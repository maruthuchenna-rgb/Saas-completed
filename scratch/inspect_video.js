const fs = require('fs');

function dumpTkhd(filepath) {
    const buffer = fs.readFileSync(filepath);
    const idx = buffer.indexOf(Buffer.from('tkhd'));
    if (idx !== -1) {
        console.log(filepath);
        console.log('tkhd version:', buffer[idx + 4]);
        const start = idx + 76;
        console.log('Bytes at 76-84:', buffer.slice(start, start + 8).toString('hex'));
        // Let's dump 96 bytes starting from tkhdIdx
        console.log('Full tkhd header (96 bytes):', buffer.slice(idx, idx + 96).toString('hex'));
    }
}
dumpTkhd('assets/video/OIG2.mp4');
dumpTkhd('assets/video/give_another_videos.mp4');
