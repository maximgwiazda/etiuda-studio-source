/* SYNTHETIC JPEG BYTES for the picture legs: the markers a 96 by 96 baseline JPEG carries, with tables and scan data that nothing here
 * decodes. `o.width`, `o.height` the frame's size; `o.extra` [marker, bytes], or a list `o.extras` of them, added before the frame; `o.frames` how many frames;
 * `o.tail` bytes of scan data added, which also makes one picture differ from another. */
const segment = (marker, body) => Buffer.concat([Buffer.from([0xff, marker, (body.length + 2) >> 8, (body.length + 2) & 255]), body]);
function jpeg(o = {}) {
  const width = o.width || 96, height = o.height || 96;
  const frame = segment(0xc0, Buffer.from([8, height >> 8, height & 255, width >> 8, width & 255, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]));
  return Buffer.concat([Buffer.from([0xff, 0xd8]), segment(0xe0, Buffer.from("JFIF\0\u0001\u0001\0\0\u0001\0\u0001\0\0", "latin1")), o.extra ? segment(o.extra[0], o.extra[1]) : Buffer.alloc(0), ...(o.extras || []).map((x) => segment(x[0], x[1])),
    segment(0xdb, Buffer.concat([Buffer.from([0]), Buffer.alloc(64, 16)])), ...Array.from({ length: o.frames || 1 }, () => frame), segment(0xc4, Buffer.concat([Buffer.from([0]), Buffer.alloc(16, 0)])),
    segment(0xda, Buffer.from([3, 1, 0, 2, 0x11, 3, 0x11, 0, 63, 0])), Buffer.from([0x12, 0x34, 0xff, 0x00, 0x56]), Buffer.alloc(o.tail || 0, 0x5a), Buffer.from([0xff, 0xd9])]);
}
export { jpeg };
