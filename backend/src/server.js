require('dotenv').config()

const app = require('./app')

const PORT = process.env.PORT || 8001

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`)
  console.log('Server listening:', server.listening)
})

server.on('close', () => {
  console.log('SERVER CLOSE EVENT FIRED')
})

server.on('error', (error) => {
  console.error('SERVER ERROR:', error)
})

process.on('beforeExit', (code) => {
  console.log('PROCESS BEFORE EXIT:', code)
})

process.on('exit', (code) => {
  console.log('PROCESS EXIT:', code)
})