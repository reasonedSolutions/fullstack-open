const express = require('express')
const morgan = require('morgan')
const app = express()
const cors = require('cors')
const Person = require('./models/person')

app.use(express.json())
app.use(morgan(function (tokens, req, res) {
  return [
    tokens.method(req, res),
    tokens.url(req, res),
    tokens.status(req, res),
    tokens.res(req, res, 'content-length'), '-',
    tokens['response-time'](req, res), 'ms',
    JSON.stringify(req.body)
  ].join(' ')
}))
app.use(express.static('public'))
app.use(cors())

const requestLogger = (request, response, next) => {
  console.log('Method:', request.method)
  console.log('Path:  ', request.path)
  console.log('Body:  ', request.body)
  console.log('---')
  next()
}

app.use(requestLogger)

app.get('/api/people', (req, res, next) => {
  Person.find({})
    .then( people => res.json(people))
    .catch( error => next(error) )
})

app.get('/info', (req, res, next) => {
  Person.countDocuments()
    .then( count => {
      res.send(`
        <p>
          Phonebook has info for ${count} people.
        </p>
        <p>
          ${new Date()}
        </p>
      `)})
    .catch(error => next(error))
})

app.get('/api/people/:id', (req, res, next) => {
  Person.findById(req.params.id).then( person => {
    if (!person) {
      res.status(404).send(`No contact found at ID # ${req.params.id}.`).end()
    }

    else res.json(person)
  })
    .catch(error => next(error))
})

app.delete('/api/people/:id', (req, res, next) => {
  Person.findByIdAndDelete(req.params.id).then( person => {
    res.status(204).end()
  })
    .catch(error => next(error))
})

app.post('/api/people', (req, res, next) => {
  if (!req.body.name) {
    res.status(400)
      .json({ "error": "Name missing"})
      .end
  }
  else if (!req.body.number) {
    res.status(400)
      .json({ "error": "Number missing"})
      .end
  }
  else {
    Person.find({name: req.body.name}).then( found => {
      if (found.length !== 0) {
        const personExists = new Error("this person already exists in the phonebook")
        personExists.name = "ExistingPersonError"
        personExists.status = 409
        throw personExists
      }
      else {
        const newPerson = new Person({
          name: req.body.name,
          number:req.body.number
        })
        return newPerson.save()
      }
    })
      .then( savedPerson => {
        res.json(savedPerson)
      })
      .catch(error => next(error))
  }
})

app.put('/api/people/:id', (req, res, next) => {
  Person.findById(req.params.id).then( person => {
    if (!person) {
      const notFound = new Error('Person with that ID not found.')
      notFound.name = 'PersonNotFoundError'
      throw notFound
    }
    else {
      person.number = req.body.number
      return person.save()
    }
  })
    .then( updatedPerson => res.json(updatedPerson))
    .catch(error => next(error))
})

const unknownEndpoint = (req, res, next) => {
  res.status(404).send({ error: 'unknown endpoint' })
}

app.use(unknownEndpoint)

const errorHandler = (error, req, res, next) => {
  console.error(error.message)

  if (error.name === 'PersonNotFoundError') {
    return res.status(404).send({ error: 'person with that id not found'})
  }

  else if (error.name === 'ExistingPersonError') {
    return res.status(error.status).send(error.message)
  }

  else if (error.name === 'CastError') {
    return res.status(400).send({ error: 'malformatted id' })
  }

  else if (error.name === 'ValidationError') {
    return res.status(400).send({ error: 'name must be at least 3 characters long'})
  }

  next(error)
}

// this has to be the last loaded middleware, also all the routes should be registered before this!
app.use(errorHandler)

const PORT = 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})