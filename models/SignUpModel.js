import mongoose from 'mongoose';

const SignUpSchema = new mongoose.Schema({
    username: {
        type: String,
        
    },
    email: {
        type: String,
        
        // match: [, 'Please enter a valid email address']
    },
    password: {
        type: String,
        
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});
const SignUpModel = mongoose.model('SignUp', SignUpSchema);
export default SignUpModel;

