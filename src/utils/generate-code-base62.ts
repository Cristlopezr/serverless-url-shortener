const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const generateCode = (id: number) => {
    return encodeBase62(id);
};

const encodeBase62 = (num: number) => {
    let result = '';
    while (num > 0) {
        result = alphabet[num % 62] + result;
        num = Math.floor(num / 62);
    }
    return result || '0';
};
