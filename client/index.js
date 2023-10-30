var http = require('http')
import App from './src/App'

http
  .createServer(function (req, res) {
    res.write(<App />)
    res.end()
  })
  .listen(80)
