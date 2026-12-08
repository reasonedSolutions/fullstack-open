const mongoose = require('mongoose')

const url = process.env.MONGODB_DB_URI

mongoose.set('strictQuery', false)
mongoose.connect(url, { family: 4 })

const personSchema = new mongoose.Schema({
    name: {
        type: String,
        minLength: [ 3, "Name needs to be 3 or more characters!" ],
        required: [true, 'User name required']
        },
    number: {
        type: String,
        validate: {
            validator: function(v) {
                return /\d{2,3}-\d{3}/.test(v);
            },
            message: props => `${props.value} is not a valid phone number!`
            },
        minLength: 8,
        required: [true, 'User phone number required']
    }
})

personSchema.set('toJSON', {
    transform: (document, returnedObject) => {
        returnedObject.id = document._id.toString()
        delete returnedObject._id
        delete returnedObject.__v
    }
})

module.exports = mongoose.model('Person', personSchema)