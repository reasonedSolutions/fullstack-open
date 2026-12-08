import { useEffect, useState } from 'react'
import Notification from './components/Notification'
import NameFilter from './components/NameFilter'
import EntryForm from './components/EntryForm'
import DisplayNames from './components/DisplayNames'
import PersonService from './services/PersonService'

const App = () => {
  const [people, setPeople] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [nameFilter, setNameFilter] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    PersonService
      .getAll()
      .then(data => {
        setPeople(data)
      })
  }, [])

  const handleNewSubmission = (event) => {
    event.preventDefault()
    const existingPerson = people.find(p => p.name === newName)
    const confirmReplace = name =>
      confirm(`${name} has already been added to the phonebook. Replace number?`)
    if (existingPerson) {
      if (confirmReplace(newName)) {
        const updatedPerson = { ...existingPerson, number: newNumber }
        PersonService.update(existingPerson.id, updatedPerson)
          .then(data => {
            setPeople(people.map(p => p.id === existingPerson.id ? updatedPerson : p))
            setMessage(`${data.name} updated`)
            setTimeout(() => {
              setMessage('')
            }, 5000)
          })
          .catch(e => {
            setMessage(e.response.data.error)
            setTimeout(() => {
              setMessage('')
            }, 5000)
          })
      }
    }
    else {
      const newPerson = {
        name: newName,
        number: newNumber,
      }
      PersonService
        .create(newPerson)
        .then(data => {
          setPeople(people.concat(data))
          setMessage(`${data.name} added`)
          setTimeout(() => {
            setMessage('')
          }, 5000)
        })
        .catch(e => {
          console.log(e)
          setMessage(e.response.data.error)
          setTimeout(() => {
            setMessage('')
          }, 5000)
        })
    }
    setNewName('')
    setNewNumber('')
  }

  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }

  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }

  const handleFilterChange = (event) => {
    setNameFilter(event.target.value)
  }

  const handleDelete = (person) => {
    if ((window.confirm(`Are you sure you want to delete ${person.name}?`))) {
      PersonService
        .remove(person.id)
        .then(response => {
          setPeople(people.filter(p => p.id !== person.id))
        })
        .catch((e) => {
          alert(`Delete failed, reason: ${e.message}`)
        })
    }
  }

  return (
    <>
      <h1>Phonebook</h1>
      <Notification message={message} />
      <NameFilter nameFilter={nameFilter} handler={handleFilterChange} />
      <h2>Add new entry</h2>
      <EntryForm newName={newName} handleNameChange={handleNameChange} newNumber={newNumber} handleNumberChange={handleNumberChange} handleNewSubmission={handleNewSubmission} />
      <h2>Numbers</h2>
      <DisplayNames people={people} nameFilter={nameFilter} handleDelete={handleDelete} />
    </>
  )
}

export default App