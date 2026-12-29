// RaptorQ (RFC 6330) for Beam, as a tiny C-style WebAssembly module (no bindings generator).
// Built on the `raptorq` crate. Symbols are generated one at a time by id, so the sender can stream
// forever; the receiver hands packets over one at a time and gets the file once it has enough.
//
// Packet id -> (source block, encoding symbol id): blocks take turns, sbn = id % Z, esi = id / Z.
// Z (the number of source blocks) comes from the file length alone, so both sides agree.

use raptorq::{
    calculate_block_offsets, Decoder, EncodingPacket, ObjectTransmissionInformation, PayloadId,
    SourceBlockEncoder,
};

/// Most source symbols per block. Smaller blocks decode faster (the solve at the end of each
/// block is the expensive step) and finish at different moments instead of all at once.
const MAX_K: u64 = 8192;

fn config(len: u64, t: u16) -> ObjectTransmissionInformation {
    let kt = (len + t as u64 - 1) / t as u64;
    let z = ((kt + MAX_K - 1) / MAX_K).max(1).min(255) as u8;
    ObjectTransmissionInformation::new(len, t, z, 1, 4)
}

#[no_mangle]
pub extern "C" fn rq_alloc(n: usize) -> *mut u8 {
    let mut v: Vec<u8> = Vec::with_capacity(n.max(1));
    let p = v.as_mut_ptr();
    core::mem::forget(v);
    p
}

#[no_mangle]
pub unsafe extern "C" fn rq_free(p: *mut u8, n: usize) {
    drop(Vec::from_raw_parts(p, 0, n.max(1)));
}

/// Number of source blocks for a file of `len` bytes in symbols of `t` bytes.
#[no_mangle]
pub extern "C" fn rq_blocks(len: u32, t: u32) -> u32 {
    config(len as u64, t as u16).source_blocks() as u32
}

pub struct Enc {
    t: usize,
    blocks: Vec<SourceBlockEncoder>,
    /// (start, end) of each block in the file; end can run past the file (zero padded)
    offsets: Vec<(usize, usize)>,
}

/// Takes ownership of `len` bytes at `p` (allocated with rq_alloc) and frees them once the blocks
/// are set up: the source symbols themselves are read by the caller from its own copy of the file.
#[no_mangle]
pub unsafe extern "C" fn rq_enc_new(p: *mut u8, len: u32, t: u32) -> *mut Enc {
    let data = Vec::from_raw_parts(p, len as usize, len as usize);
    let cfg = config(len as u64, t as u16);
    let offsets = calculate_block_offsets(&data, &cfg);
    let mut blocks = Vec::with_capacity(offsets.len());
    for (i, &(start, end)) in offsets.iter().enumerate() {
        let block: Vec<u8> = if end > data.len() {
            let mut b = data[start..].to_vec();
            b.resize(end - start, 0);
            b
        } else {
            data[start..end].to_vec()
        };
        blocks.push(SourceBlockEncoder::new(i as u8, &cfg, &block));
    }
    drop(data);
    Box::into_raw(Box::new(Enc { t: t as usize, blocks, offsets }))
}

/// Where source block `sbn` starts in the file, in bytes.
#[no_mangle]
pub unsafe extern "C" fn rq_enc_block_start(e: *mut Enc, sbn: u32) -> u32 {
    (&*e).offsets[sbn as usize].0 as u32
}

/// How many source symbols block `sbn` has.
#[no_mangle]
pub unsafe extern "C" fn rq_enc_block_k(e: *mut Enc, sbn: u32) -> u32 {
    let e = &*e;
    let (start, end) = e.offsets[sbn as usize];
    ((end - start) / e.t) as u32
}

/// Write repair symbol `esi` (at least the block's source symbol count) of block `sbn` to `out`.
#[no_mangle]
pub unsafe extern "C" fn rq_enc_repair(e: *mut Enc, sbn: u32, esi: u32, out: *mut u8) {
    let e = &*e;
    let (start, end) = e.offsets[sbn as usize];
    let k = ((end - start) / e.t) as u32;
    let pk = e.blocks[sbn as usize].repair_packets(esi - k, 1);
    core::slice::from_raw_parts_mut(out, e.t).copy_from_slice(pk[0].data());
}

#[no_mangle]
pub unsafe extern "C" fn rq_enc_drop(e: *mut Enc) {
    drop(Box::from_raw(e));
}

pub struct Dec {
    z: u32,
    t: usize,
    dec: Decoder,
    out: Option<Vec<u8>>,
}

#[no_mangle]
pub extern "C" fn rq_dec_new(len: u32, t: u32) -> *mut Dec {
    let cfg = config(len as u64, t as u16);
    Box::into_raw(Box::new(Dec {
        z: cfg.source_blocks() as u32,
        t: t as usize,
        dec: Decoder::new(cfg),
        out: None,
    }))
}

/// Add symbol `id` (t bytes at `p`). Returns 1 once the whole file is decoded, else 0.
#[no_mangle]
pub unsafe extern "C" fn rq_dec_add(d: *mut Dec, id: u32, p: *const u8) -> u32 {
    let d = &mut *d;
    if d.out.is_some() {
        return 1;
    }
    let data = core::slice::from_raw_parts(p, d.t).to_vec();
    let pk = EncodingPacket::new(PayloadId::new((id % d.z) as u8, id / d.z), data);
    if let Some(v) = d.dec.decode(pk) {
        d.out = Some(v);
        return 1;
    }
    0
}

#[no_mangle]
pub unsafe extern "C" fn rq_dec_result(d: *mut Dec) -> *const u8 {
    match &(*d).out {
        Some(v) => v.as_ptr(),
        None => core::ptr::null(),
    }
}

#[no_mangle]
pub unsafe extern "C" fn rq_dec_drop(d: *mut Dec) {
    drop(Box::from_raw(d));
}
