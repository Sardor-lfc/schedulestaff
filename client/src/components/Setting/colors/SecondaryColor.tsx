import * as React from 'react'
import Box from '@mui/material/Box'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import Select, { SelectChangeEvent } from '@mui/material/Select'
function SecondaryColor() {
  const [secondaryColor, setSecondaryColor] = React.useState('')

  const handleChange = (event: SelectChangeEvent) => {
    setSecondaryColor(event.target.value as string)
  }
  return (
    <div className="mt-10 dark:bg-gray-800">
      {' '}
      <Box>
        <FormControl fullWidth>
          <InputLabel
            id="demo-simple-select-label"
            className="dark:text-gray-300"
          >
            Secondary Color
          </InputLabel>
          <Select
            labelId="demo-simple-select-label"
            id="demo-simple-select"
            value={secondaryColor}
            label="Primar Color"
            onChange={handleChange}
            className="dark:text-gray-300"
          >
            <MenuItem value="Blue">Blue</MenuItem>
            <MenuItem value="Red">Red</MenuItem>
            <MenuItem value="Green">Green</MenuItem>
            <MenuItem value="Yellow">Yellow</MenuItem>
            <MenuItem value="Orange">Orange</MenuItem>
            <MenuItem value="Purple">Purple</MenuItem>
            <MenuItem value="Pink">Pink</MenuItem>
            <MenuItem value="Brown">Brown</MenuItem>
            <MenuItem value="Black">Black</MenuItem>
            <MenuItem value="White">White</MenuItem>
            <MenuItem value="Gray">Gray</MenuItem>
            <MenuItem value="Cyan">Cyan</MenuItem>
            <MenuItem value="Magenta">Magenta</MenuItem>
            <MenuItem value="Lime">Lime</MenuItem>
            <MenuItem value="Teal">Teal</MenuItem>
            <MenuItem value="Aqua">Aqua</MenuItem>
            <MenuItem value="Navy">Navy</MenuItem>
            <MenuItem value="Maroon">Maroon</MenuItem>
            <MenuItem value="Olive">Olive</MenuItem>
            <MenuItem value="Silver">Silver</MenuItem>
          </Select>
        </FormControl>
      </Box>
    </div>
  )
}

export default SecondaryColor
