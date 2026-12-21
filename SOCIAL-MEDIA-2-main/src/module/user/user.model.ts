import mongoose, { Schema, Document } from "mongoose";
import { UserRole, AccountPrivacy } from "../../common/enums";

export interface IUser extends Document {
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    password: string;
    bio?: string;
    profilePicture?: string;
    profileImage?: string;
    role: UserRole;
    privacy: AccountPrivacy;
    isVerified: boolean;
    verificationCode?: string;
    verificationCodeExpires?: Date;
    followers: mongoose.Types.ObjectId[];
    following: mongoose.Types.ObjectId[];
}

const userSchema = new Schema<IUser>({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    bio: { type: String, default: "" },
    profilePicture: { type: String, default: "" },
    profileImage: { type: String, default: "" },
    role: { type: String, enum: Object.values(UserRole), default: UserRole.USER },
    privacy: { type: String, enum: Object.values(AccountPrivacy), default: AccountPrivacy.PUBLIC },
    isVerified: { type: Boolean, default: false },
    verificationCode: String,
    verificationCodeExpires: Date,
    followers: [{ type: Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });

export const User = mongoose.model<IUser>("User", userSchema);