import nodemailer from "nodemailer";
import { config } from "../../config/config.services";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: config.emailUser, pass: config.emailPassword }
});

export const sendEmail = async (to: string, subject: string, html: string) => {
    await transporter.sendMail({
        from: config.emailUser,
        to,
        subject,
        html
    });
};