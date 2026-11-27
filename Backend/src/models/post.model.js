// const mongoose = require('mongoose');

// const postSchema = new mongoose.Schema({
// image :String,
// caption :String,
// });

// const postModel = mongoose.model('Post', postSchema);
// module.exports = postModel;


const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({

    image: {
        type: String,
        required: true
    },

    caption: {
        type: String,
        default: ""
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],

    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },

        text: {
            type: String,
            required: true
        },

        createdAt: {
            type: Date,
            default: Date.now
        }
    }]

}, { timestamps: true });

const postModel = mongoose.model('Post', postSchema);
module.exports = postModel;

