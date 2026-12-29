# color.wasm

The two heavy loops of Beam's color decoder in C, with WebAssembly SIMD and no C library: deciding
the cells of a frame, and LDPC decoding of 8 tiles at a time. `turbo.js` loads it in the decoder
workers as `/beam/color.wasm`, and has the same steps in JavaScript for browsers without SIMD.

Build (clang with the wasm32 target, and wasm-ld):

    clang --target=wasm32 -O3 -msimd128 -fno-builtin -nostdlib -Wl,--no-entry -Wl,--strip-all -o ../color.wasm color.c
