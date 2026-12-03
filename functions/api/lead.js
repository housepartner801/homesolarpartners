// POST /api/lead: checks a lead from /call and passes it to the Google Sheet script (lead-sheet/Code.gs).
// Needs LEAD_WEBHOOK_URL and LEAD_WEBHOOK_SECRET in the Cloudflare Pages settings.

// Saved with every lead as the record of what the person agreed to.
// Must match the consent paragraph in call.html word for word.
export const CONSENT = 'By clicking “Request my call,” I confirm I am 18 or older, and I ask Home Solar Partners to share my information with Sunrun. I authorize Sunrun representatives and Home Solar Partners to contact me about solar and battery products and services by phone call, text message and email at the number and address I provided, including with automated technology and prerecorded or artificial voice messages, even if my number is on a Do Not Call list. Consent is not a condition of any purchase; to ask a question without giving consent, email info@homesolarpartners.com. Message and data rates may apply, and message frequency varies. Reply HELP for help or STOP to opt out of texts. I can opt out of calls or emails at any time.';

const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');

export function clean(form) {
  const get = (k, max = 100) => String(form.get(k) ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
  const phone = get('phone').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  const lead = {
    firstName: get('first_name'), lastName: get('last_name'), email: get('email', 254), phone,
    street: get('street', 200), city: get('city'), state: get('state').toUpperCase(), zip: get('zip'),
    ownsHome: get('owns_home'),
  };
  const errors = [];
  if (!lead.firstName) errors.push('first_name');
  if (!lead.lastName) errors.push('last_name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.push('email');
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(phone)) errors.push('phone');
  if (!lead.street) errors.push('street');
  if (!lead.city) errors.push('city');
  if (!STATES.includes(lead.state)) errors.push('state');
  if (!/^\d{5}(-\d{4})?$/.test(lead.zip)) errors.push('zip');
  if (!['Yes', 'No'].includes(lead.ownsHome)) errors.push('owns_home');
  return { lead, errors };
}

export async function onRequestPost({ request, env }) {
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');
  const fail = (status, message, fields = []) => wantsJson
    ? Response.json({ ok: false, message, fields }, { status })
    : new Response(message + ' Use your browser’s Back button to return to the form.', { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const done = () => wantsJson
    ? Response.json({ ok: true })
    : new Response(null, { status: 303, headers: { location: '/thanks' } });

  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return fail(403, 'This form can only be sent from our website.');

  let form;
  try { form = await request.formData(); } catch { return fail(400, 'We could not read the form.'); }
  if (form.get('hp_ref')) return done(); // hidden field that only bots fill in

  const { lead, errors } = clean(form);
  if (errors.length) return fail(422, 'Please check the highlighted fields.', errors);

  const sorry = 'Sorry, your request did not go through. Please try again in a few minutes.';
  if (!env.LEAD_WEBHOOK_URL || !env.LEAD_WEBHOOK_SECRET) {
    console.error('Lead form is not configured');
    return fail(503, sorry);
  }
  try {
    const res = await fetch(env.LEAD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...lead,
        secret: env.LEAD_WEBHOOK_SECRET,
        submittedAt: new Date().toISOString(),
        consent: CONSENT,
        ip: request.headers.get('cf-connecting-ip') || '',
        userAgent: (request.headers.get('user-agent') || '').slice(0, 300),
        source: String(form.get('source') || '').slice(0, 200),
      }),
    });
    // Apps Script answers 200 even when it fails, so check the body too
    if (!res.ok || (await res.json()).ok !== true) throw new Error('Lead sheet answered ' + res.status);
  } catch (e) {
    console.error(e.message);
    return fail(502, sorry);
  }
  return done();
}
