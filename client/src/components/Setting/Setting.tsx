import Sheet from '@mui/joy/Sheet'
import DeleteAccount from './DeleteAccount'
import Appearance from './Appearance'

function Setting() {
  return (
    <div>
      <Sheet variant="outlined" color="neutral" sx={{ p: 4 }}>
        <DeleteAccount />
        <Appearance />
      </Sheet>
    </div>
  )
}

export default Setting
