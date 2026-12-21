import bcrypt from "bcrypt";

export const hashPassword = async (password: string) =>
    bcrypt.hash(password, await bcrypt.genSalt(10));

export const comparePassword = async (password: string, hashedPassword: string) =>
    bcrypt.compare(password, hashedPassword);