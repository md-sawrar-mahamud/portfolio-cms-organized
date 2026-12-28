
import { MongoClient, ObjectId } from 'mongodb';
import crypto from 'node:crypto';
import { scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

const PUBLIC_COLS = [
  'media',
  'documents',
  'pages',
  'travels',
  'settings',
  'sections',
  'research',
  'content',
  'stats',
  'education',
  'skills',
  'training',
  'experience',
  'achievements',
  'contacts'
];
const PRIVATE_COLS = ['inquiries'];
const COLS = [...PUBLIC_COLS, ...PRIVATE_COLS];
const PUBLIC_SETTINGS = ['nav', 'profile'];

const env = process.env;

let conn;
let seedChain = Promise.resolve();

/* ---------- MongoDB connection ---------- */

const db = async () => {
  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing from environment variables');
  }

  try {
    conn ??= new MongoClient(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000
    }).connect();

    const client = await conn;

    return client.db(env.MONGODB_DB || 'portfolio');

  } catch (error) {
    conn = null;
    throw error;
  }
};

/* ---------- Helpers ---------- */

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
      ...headers
    }
  });

const clean = ({ _id, ...rest }) => ({
  id: String(_id),
  ...rest
});

const fail = (message, status = 400) =>
  Object.assign(new Error(message), { status });

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/* ---------- Document validation ---------- */

const cleanDoc = data => {
  const obj = { ...data };

  delete obj._id;
  delete obj.id;

  if ('link' in obj) {
    const link = String(obj.link || '').trim();

    if (!link) {
      obj.link = '';
    } else if (
      /^https?:\/\/[^\s]+$/i.test(link) &&
      link.length < 500
    ) {
      obj.link = link;
    } else {
      throw fail('Website link must start with http:// or https://');
    }
  }

  return obj;
};

/* ---------- Authentication ---------- */

const hmac = payload =>
  crypto.createHmac('sha256', env.TOKEN_SECRET)
    .update(payload)
    .digest('base64url');

const sha = value =>
  crypto.createHash('sha256')
    .update(value)
    .digest();

const makeToken = epoch => {
  const payload = `${Date.now() + 12 * 3600e3}.${epoch}`;

  return payload + '.' + hmac(payload);
};

const valid = (token, epoch) => {
  const [a, b, signature] = (token || '').split('.');

  if (!a || b === undefined || !signature) {
    return false;
  }

  const expected = hmac(`${a}.${b}`);

  return (
    signature.length === expected.length &&
    crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expected)
    ) &&
    Number(a) > Date.now() &&
    Number(b) === epoch
  );
};

/* ---------- Password management ---------- */

// Password is stored as a scrypt hash in the private collection.
// ADMIN_PASSWORD is used until the admin changes or resets it.

async function checkPassword(password, auth) {
  password = String(password || '');

  if (auth.hash) {
    return crypto.timingSafeEqual(
      await scrypt(
        password,
        Buffer.from(auth.salt, 'hex'),
        64
      ),
      Buffer.from(auth.hash, 'hex')
    );
  }

  return (
    !!env.ADMIN_PASSWORD &&
    crypto.timingSafeEqual(
      sha(password),
      sha(env.ADMIN_PASSWORD)
    )
  );
}

async function setPassword(priv, password, epoch) {
  const salt = crypto.randomBytes(16);

  const hash = await scrypt(
    password,
    salt,
    64
  );

  await priv.updateOne(
    { _id: 'auth' },
    {
      $set: {
        salt: salt.toString('hex'),
        hash: hash.toString('hex'),
        epoch
      }
    },
    { upsert: true }
  );
}

/* ---------- Cloudinary ---------- */

const sha1 = value =>
  crypto.createHash('sha1')
    .update(value)
    .digest('hex');

async function destroyAsset(data) {
  if (!data?.public_id) return;

  const timestamp = Math.floor(Date.now() / 1000);

  const body = new URLSearchParams({
    public_id: data.public_id,
    timestamp,
    invalidate: 'true',
    api_key: env.CLOUDINARY_API_KEY,

    signature: sha1(
      `invalidate=true&public_id=${data.public_id}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`
    )
  });

  await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${data.rtype || 'image'}/destroy`,
    {
      method: 'POST',
      body
    }
  );
}

/* ---------- Main API handler ---------- */

export default async function handler(req) {
  try {
    const database = await db();

    const priv = database.collection('private');

    /* ---------- GET: Public & Authenticated Reads ---------- */

    if (req.method === 'GET') {
      const url = new URL(req.url);

      if (url.searchParams.get('op') === 'bootstrap') {
        const collectionsToLoad = [
          'stats',
          'education',
          'skills',
          'training',
          'experience',
          'achievements',
          'contacts',
          'research',
          'media',
          'documents',
          'travels',
          'sections',
          'content'
        ];
        const [settingsRows, ...colResults] = await Promise.all([
          database
            .collection('settings')
            .find({ key: { $in: PUBLIC_SETTINGS } })
            .toArray(),
          ...collectionsToLoad.map(c =>
            database
              .collection(c)
              .find({})
              .sort(
                c === 'travels'
                  ? { visited_on: -1, sort: 1 }
                  : { sort: 1, created_at: 1 }
              )
              .toArray()
          )
        ]);

        const settingsMap = {};
        for (const row of settingsRows) {
          settingsMap[row.key] = row.value;
        }

        const out = { settings: settingsMap };
        collectionsToLoad.forEach((c, idx) => {
          out[c] = colResults[idx].map(clean);
        });

        return json(out, 200, { 'cache-control': 'no-store, max-age=0' });
      }

      const collection = url.searchParams.get('c');

      if (!COLS.includes(collection)) {
        return json({ error: 'Unknown collection' }, 400);
      }

      if (PRIVATE_COLS.includes(collection)) {
        const authDoc = (await priv.findOne({ _id: 'auth' })) || {};
        const bearer = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
        if (!valid(bearer, authDoc.epoch || 0)) {
          return json({ error: 'Please sign in again' }, 401);
        }
      }

      if (
        collection === 'settings' &&
        !PUBLIC_SETTINGS.includes(url.searchParams.get('key'))
      ) {
        return json([]);
      }

      const query = {};

      for (const key of [
        'kind',
        'slug',
        'key',
        'category',
        'page'
      ]) {
        if (url.searchParams.get(key)) {
          query[key] = url.searchParams.get(key);
        }
      }

      if (url.searchParams.get('ref')) {
        query.ref_id = url.searchParams.get('ref');
      }

      const rows = await database
        .collection(collection)
        .find(query)
        .sort(
          collection === 'travels'
            ? { visited_on: -1 }
            : collection === 'inquiries'
              ? { created_at: -1 }
              : { sort: 1, created_at: 1 }
        )
        .toArray();

      return json(
        rows.map(clean),
        200,
        { 'cache-control': 'no-store, max-age=0' }
      );
    }

    /* ---------- Only POST allowed below ---------- */

    if (req.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405);
    }

    const body = await req.json();

    const auth = (
      await priv.findOne({ _id: 'auth' })
    ) || {};

    const epoch = auth.epoch || 0;

    /* ---------- Public Contact Form Submission ---------- */

    if (body.op === 'contact_submit') {
      const name = String(body.name || '').trim().slice(0, 120);
      const email = String(body.email || '').trim().slice(0, 160);
      const topic = String(body.topic || 'General Inquiry').trim().slice(0, 120);
      const message = String(body.message || '').trim().slice(0, 4000);

      if (!name || !message) {
        throw fail('Please provide both your name and message.');
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw fail('Please enter a valid email address.');
      }

      const doc = {
        name,
        email,
        topic,
        message,
        read: false,
        created_at: new Date(),
        sort: Date.now()
      };

      const res = await database.collection('inquiries').insertOne(doc);
      return json({ ok: true, id: String(res.insertedId) });
    }

    /* ---------- Login ---------- */

    if (body.op === 'login') {
      if (await checkPassword(body.password, auth)) {
        return json({
          token: makeToken(epoch)
        });
      }

      await wait(1000);

      return json({
        error: 'Wrong password'
      }, 401);
    }

    /* ---------- Forgot password ---------- */

    if (body.op === 'forgot') {
      const generic = json({
        ok: true,
        message: 'If email reset is set up, a reset link has been sent to the admin email. It expires in 15 minutes.'
      });

      if (!env.RESEND_API_KEY || !env.ADMIN_EMAIL) {
        console.error(
          'Forgot password: RESEND_API_KEY / ADMIN_EMAIL not set'
        );

        return generic;
      }

      const reset = await priv.findOne({
        _id: 'reset'
      });

      if (
        reset?.last &&
        Date.now() - reset.last < 60000
      ) {
        return generic;
      }

      const token = crypto.randomBytes(32)
        .toString('base64url');

      await priv.updateOne(
        { _id: 'reset' },
        {
          $set: {
            hash: sha(token).toString('hex'),
            exp: Date.now() + 15 * 60e3,
            last: Date.now()
          }
        },
        { upsert: true }
      );

      const link =
        `${(env.SITE_URL || new URL(req.url).origin).replace(/\/$/, '')}/admin.html#reset=${token}`;

      const response = await fetch(
        'https://api.resend.com/emails',
        {
          method: 'POST',

          headers: {
            authorization: 'Bearer ' + env.RESEND_API_KEY,
            'content-type': 'application/json'
          },

          body: JSON.stringify({
            from:
              env.MAIL_FROM ||
              'Portfolio Admin <onboarding@resend.dev>',

            to: [env.ADMIN_EMAIL],

            subject: 'Reset your portfolio admin password',

            html: `
              <p>Someone asked to reset the admin password for your portfolio.</p>
              <p>
                <a href="${link}">Set a new password</a>
                (valid for 15 minutes, works once).
              </p>
              <p>If this was not you, ignore this email; nothing changes.</p>
            `
          })
        }
      );

      if (!response.ok) {
        console.error(
          'Resend error',
          response.status,
          await response.text()
        );
      }

      return generic;
    }

    /* ---------- Reset password ---------- */

    if (body.op === 'reset') {
      const password = String(body.password || '');

      if (password.length < 10) {
        throw fail('Use at least 10 characters');
      }

      const reset = await priv.findOne({
        _id: 'reset'
      });

      const suppliedHash = sha(String(body.token || ''));

      const storedHash = reset?.hash
        ? Buffer.from(reset.hash, 'hex')
        : null;

      const validReset =
        storedHash &&
        storedHash.length === suppliedHash.length &&
        reset.exp > Date.now() &&
        crypto.timingSafeEqual(suppliedHash, storedHash);

      if (!validReset) {
        await wait(1000);

        throw fail(
          'This reset link is invalid or has expired'
        );
      }

      await setPassword(
        priv,
        password,
        epoch + 1
      );

      await priv.deleteOne({
        _id: 'reset'
      });

      return json({ ok: true });
    }

    /* ---------- Authenticated operations ---------- */

    const authorization =
      (req.headers.get('authorization') || '')
        .replace(/^Bearer\s+/i, '');

    if (!valid(authorization, epoch)) {
      return json({
        error: 'Please sign in again'
      }, 401);
    }

    /* ---------- Change password ---------- */

    if (body.op === 'changepw') {
      const password = String(body.password || '');

      if (password.length < 10) {
        throw fail('Use at least 10 characters');
      }

      if (!(await checkPassword(body.current, auth))) {
        await wait(1000);

        throw fail('Current password is wrong', 403);
      }

      await setPassword(
        priv,
        password,
        epoch + 1
      );

      return json({
        token: makeToken(epoch + 1)
      });
    }

    /* ---------- Cloudinary signing ---------- */

    if (body.op === 'sign') {
      const folder =
        'portfolio/' +
        String(body.folder || 'misc')
          .replace(/[^a-z0-9/_-]/gi, '');

      const timestamp = Math.floor(Date.now() / 1000);

      return json({
        cloud: env.CLOUDINARY_CLOUD_NAME,
        apiKey: env.CLOUDINARY_API_KEY,
        folder,
        timestamp,

        signature: sha1(
          `folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`
        )
      });
    }

    /* ---------- Update settings ---------- */

    if (body.op === 'setting') {
      await database.collection('settings').updateOne(
        { key: body.key },
        {
          $set: {
            key: body.key,
            value: body.value,
            updated_at: new Date()
          }
        },
        { upsert: true }
      );

      return json({ ok: true });
    }

    /* ---------- Admin Dashboard Bootstrap ---------- */

    if (body.op === 'admin_bootstrap') {
      const targetCols = COLS.filter(c => c !== 'settings');
      const [settingsRows, ...colData] = await Promise.all([
        database.collection('settings').find({}).toArray(),
        ...targetCols.map(c =>
          database
            .collection(c)
            .find({})
            .sort(
              c === 'travels'
                ? { visited_on: -1, sort: 1 }
                : c === 'inquiries'
                  ? { created_at: -1 }
                  : { sort: 1, created_at: 1 }
            )
            .toArray()
        )
      ]);

      const settingsMap = {};
      for (const s of settingsRows) settingsMap[s.key] = s.value;

      const out = {
        settings: settingsMap,
        capabilities: {
          cloudinary: !!(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET),
          email_reset: !!(env.RESEND_API_KEY && env.ADMIN_EMAIL)
        }
      };
      targetCols.forEach((c, i) => {
        out[c] = colData[i].map(clean);
      });
      return json(out);
    }

    /* ---------- Bulk Seed / Restore Defaults ---------- */

    if (body.op === 'seed_collection') {
      if (!COLS.includes(body.c) || body.c === 'settings') {
        throw fail('Invalid collection for seeding');
      }
      if (!Array.isArray(body.docs)) {
        throw fail('Docs array required');
      }
      const runSeed = async () => {
        const target = database.collection(body.c);
        const filter = body.kind ? { kind: body.kind } : {};
        if (body.replace) {
          await target.deleteMany(filter);
        } else {
          const existingCount = await target.countDocuments(filter);
          if (existingCount > 0) {
            return { ok: true, skipped: true, count: existingCount };
          }
        }
        if (body.docs.length) {
          const docs = body.docs.map((d, idx) => ({
            ...cleanDoc(d),
            created_at: new Date(),
            sort: idx
          }));
          await target.insertMany(docs);
        }
        return { ok: true, inserted: body.docs.length };
      };
      seedChain = seedChain.then(runSeed, runSeed);
      return json(await seedChain);
    }

    /* ---------- Collection operations ---------- */

    if (!COLS.includes(body.c)) {
      return json({
        error: 'Unknown collection'
      }, 400);
    }

    const collection = database.collection(body.c);

    const objectId = () => {
      if (!ObjectId.isValid(body.id)) {
        throw fail('Invalid document ID');
      }

      return new ObjectId(body.id);
    };

    /* ---------- Insert ---------- */

    if (body.op === 'insert') {
      const doc = {
        ...cleanDoc(body.doc),
        created_at: new Date(),
        sort: Date.now()
      };

      const result = await collection.insertOne(doc);

      return json(
        clean({
          _id: result.insertedId,
          ...doc
        })
      );
    }

    /* ---------- Update ---------- */

    if (body.op === 'update') {
      const id = objectId();
      const previous = await collection.findOne({ _id: id });
      const next = cleanDoc(body.set);
      if (body.c === 'sections' && previous?.public_id && next.public_id && previous.public_id !== next.public_id) {
        await destroyAsset(previous);
      }
      if (body.c === 'research' && previous?.pdf_public_id && next.pdf_public_id && previous.pdf_public_id !== next.pdf_public_id) {
        await destroyAsset({ public_id: previous.pdf_public_id, rtype: 'raw' });
      }
      await collection.updateOne({ _id: id }, { $set: next });
      return json({ ok: true });
    }

    /* ---------- Delete ---------- */

    if (body.op === 'delete') {
      const id = objectId();

      const doc = await collection.findOne({
        _id: id
      });

      await destroyAsset(doc);
      if (body.c === 'research' && doc?.pdf_public_id) await destroyAsset({ public_id: doc.pdf_public_id, rtype: 'raw' });

      if (body.c === 'travels') {
        const photos = await database
          .collection('media')
          .find({ ref_id: body.id })
          .toArray();

        for (const photo of photos) {
          await destroyAsset(photo);
        }

        await database
          .collection('media')
          .deleteMany({ ref_id: body.id });
      }

      await collection.deleteOne({
        _id: id
      });

      return json({ ok: true });
    }

    /* ---------- Reorder ---------- */

    if (body.op === 'reorder') {
      if (!Array.isArray(body.ids)) {
        throw fail('Invalid reorder data');
      }

      await collection.bulkWrite(
        body.ids.map((id, index) => ({
          updateOne: {
            filter: {
              _id: new ObjectId(id)
            },

            update: {
              $set: {
                sort: index
              }
            }
          }
        }))
      );

      return json({ ok: true });
    }

    return json({
      error: 'Unknown action'
    }, 400);

  } catch (error) {
    if (error.status) {
      return json({
        error: error.message
      }, error.status);
    }

    console.error('API Error:', error);

    return json({
      error: 'Server error: ' + error.message
    }, 500);
  }
}
