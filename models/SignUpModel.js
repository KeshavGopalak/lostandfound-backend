import mongoose from 'mongoose';

const SignUpSchema = new mongoose.Schema({
    username: {
        type: String,
        trim: true,
    },
    email: {
        type: String,
        trim: true,
    },
    password: {
        type: String,
    },
    avatar: {
        type: String,
        default: "",
    },
    bio: {
        type: String,
        default: "",
    },
    phone: {
        type: String,
        default: "",
    },
    major: {
        type: String,
        default: "",
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});
const SignUpModel = mongoose.model('SignUp', SignUpSchema);
export default SignUpModel;

