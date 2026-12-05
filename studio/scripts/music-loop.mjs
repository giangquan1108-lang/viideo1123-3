function loopEnd(samples, rate) {
  const length = samples.length / 2;
  const block = Math.max(1, Math.round(rate / 4));
  const blocks = Math.min(Math.floor(length / block / 2), 48);
  if (blocks < 8) return length;

  // Only trim a quiet tail when the preceding part of the lookback is audible.
  const powers = [];
  for (let i = 0; i < blocks; i++) {
    const end = length - i * block;
    let power = 0;
    for (let sample = (end - block) * 2; sample < end * 2; sample++) {
      power += samples[sample] ** 2;
    }
    powers.push(power / (block * 2));
  }
  const peak = Math.max(...powers);
  if (peak === 0 || powers[0] > peak * 10 ** (-24 / 10)) return length;
  const audible = powers.findIndex((power) => power >= peak * 0.1);
  return length - audible * block;
}

export function musicLoop(samples, rate, duration) {
  const length = loopEnd(samples, rate);
  const overlap = Math.min(2 * rate, Math.floor(length / 3));
  const stride = length - overlap;

  function sampleAt(frame, channel) {
    const offset = frame % stride;
    const incoming = samples[offset * 2 + channel];
    const edge = Math.max(0, Math.min(1, frame / rate, (duration - frame - 1) / (3 * rate)));
    if (frame < stride || offset >= overlap) return incoming * edge;
    const angle = (offset / overlap) * Math.PI / 2;
    const outgoing = samples[(stride + offset) * 2 + channel];
    return (outgoing * Math.cos(angle) + incoming * Math.sin(angle)) * edge;
  }

  return {
    sampleAt,
    joinCount: Math.floor((duration - 1) / stride),
    joinIntervalSeconds: stride / rate,
    crossfadeSeconds: overlap / rate,
    sourceSeconds: samples.length / 2 / rate,
    loopEndSeconds: length / rate,
  };
}
