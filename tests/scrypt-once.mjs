/* SCRYPT ONCE PER INPUT, AND A KEY READ ONCE PER INPUT, for the legs only. A leg that opens the same test key again and again pays
   the full cost every time: scrypt is slow by design, and a leg that drives the product reads the same few keys from the same
   bytes thousands of times. scrypt is a pure function of its inputs, so a result kept by every one of them (passphrase, salt,
   length, N, r, p, maxmem) is the same bytes the call would give. A key opened with a new passphrase, a new salt or a new cost is
   still stretched in full, so a wrong passphrase is refused as before and a changed cost reaches the product unchanged.

   Imported first, for its effect, before the product's modules are loaded, by a leg that opens keys many times. Nothing in src/
   or shell/ is touched: the process's own `crypto` functions are the ones patched, in this process only. ETIUDA_SCRYPT_ONCE=off
   turns it off, for a run that wants the full cost every time. counts() on crypto.scryptSync says how much was kept. */
import crypto from "node:crypto";
import { syncBuiltinESMExports } from "node:module";

if (process.env.ETIUDA_SCRYPT_ONCE !== "off" && !crypto.scryptSync.__once) {
  const real = crypto.scryptSync;
  const kept = new Map();
  let calls = 0, stretched = 0, reads = 0, parsed = 0;
  const bytes = (x) => (Buffer.isBuffer(x) || ArrayBuffer.isView(x) ? Buffer.from(x.buffer, x.byteOffset, x.byteLength) : Buffer.from(String(x), "utf8"));
  const once = function scryptSync(password, salt, keylen, options) {
    calls++;
    const o = options || {};
    const key = crypto.createHash("sha256").update(bytes(password)).update("\0").update(bytes(salt)).update("\0")
      .update(JSON.stringify([keylen, o.N || o.cost || 0, o.r || o.blockSize || 0, o.p || o.parallelization || 0, o.maxmem || 0])).digest("hex");
    const had = kept.get(key);
    if (had) return Buffer.from(had);
    stretched++;
    const out = real.call(crypto, password, salt, keylen, options);
    kept.set(key, Buffer.from(out));
    return out;
  };
  once.__once = true;
  once.counts = () => ({ calls, stretched, reads, parsed });
  crypto.scryptSync = once;

  /* THE SAME FOR A KEY READ FROM THE SAME BYTES. tests/relay-studio.mjs spent 331 of 1364 seconds in crypto.createPrivateKey and 71
     in KeyObject export, reading the same few keys again and again. A KeyObject cannot be changed once made, so the one made from
     given bytes (with their format, type and passphrase) serves every later read of the same input; an input that does not parse
     still throws every time, since only a made key is kept. A key given as a KeyObject or a JWK is passed through, never kept.
     export() is kept per key and per options, and a Buffer answer is handed out as a copy, so no caller can change another's. */
  const keyMemo = (real) => {
    const made = new Map();
    return function (key) {
      reads++;
      let id = null;
      try {
        const o = key && typeof key === "object" && !Buffer.isBuffer(key) && !ArrayBuffer.isView(key) ? key : { key };
        const raw = (v) => typeof v === "string" || Buffer.isBuffer(v) || ArrayBuffer.isView(v);
        /* only bytes or text are kept by: a KeyObject (createPublicKey of a private key), a JWK or anything else passes through */
        if (key instanceof crypto.KeyObject || o.format === "jwk" || !raw(o.key)) id = null;
        else id = crypto.createHash("sha256").update(bytes(o.key)).update("\0")
          .update(JSON.stringify([o.format || "", o.type || "", o.encoding || "", o.passphrase == null ? null : bytes(o.passphrase).toString("hex")])).digest("hex");
      } catch (e) { id = null; }
      if (id && made.has(id)) return made.get(id);
      parsed++;
      const k = real.apply(crypto, arguments);
      if (id) made.set(id, k);
      return k;
    };
  };
  crypto.createPrivateKey = keyMemo(crypto.createPrivateKey);
  crypto.createPublicKey = keyMemo(crypto.createPublicKey);
  /* export() is an own method of each concrete key class (public, private, secret), not of KeyObject.prototype, so each of
     those prototypes is patched; patching KeyObject.prototype alone would keep nothing. */
  const sample = crypto.generateKeyPairSync("ed25519");
  const protos = new Set([sample.publicKey, sample.privateKey, crypto.createSecretKey(Buffer.alloc(16))].map(Object.getPrototypeOf));
  for (const KO of protos) {
    if (typeof KO.export !== "function" || !Object.prototype.hasOwnProperty.call(KO, "export")) continue;
    const realExport = KO.export, out = new WeakMap();
    KO.export = function (options) {
      let per = out.get(this);
      if (!per) { per = new Map(); out.set(this, per); }
      let id;
      /* an encrypted export draws a fresh salt and IV each time, so it is never kept */
      try { id = options && options.cipher ? null : JSON.stringify(options || {}, (k, v) => (Buffer.isBuffer(v) ? bytes(v).toString("hex") : v)); } catch (e) { id = null; }
      if (id && per.has(id)) { const v = per.get(id); return Buffer.isBuffer(v) ? Buffer.from(v) : v && typeof v === "object" ? JSON.parse(JSON.stringify(v)) : v; }
      const v = realExport.call(this, options);
      if (id) per.set(id, Buffer.isBuffer(v) ? Buffer.from(v) : v && typeof v === "object" ? JSON.parse(JSON.stringify(v)) : v);
      return v;
    };
  }
  syncBuiltinESMExports();
}
