/** 받침에 맞춰 조사를 붙인다. josa("눈", "이", "가") → "눈이", josa("벽난로", "으로", "로") → "벽난로로" */
export function josa(word: string, withFinal: string, withoutFinal: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return word + withoutFinal;
  const final = code % 28;
  // "으로"는 ㄹ 받침 뒤에서 "로"가 된다.
  const useFinal = final !== 0 && !(withFinal === "으로" && final === 8);
  return word + (useFinal ? withFinal : withoutFinal);
}
