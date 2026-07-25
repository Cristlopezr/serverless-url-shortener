const alphabet = process.env.ALPHABET;

export const generateCode = (id: number) => {
    return encodeBase62(id)
}

const encodeBase62 = (num: number) => {
    if (!alphabet) {
        throw new Error("Alphabet not defined.")
    }
    let result = "";
    while (num > 0) {
        result = alphabet[num % 62] + result;
        num = Math.floor(num / 62);
    }
    console.log(result)
    return result || "0";
}