import Sheet from '@mui/joy/Sheet'
import DeleteAccount from './DeleteAccount'
import Appearance from './Appearance'

function Setting() {
  return (
    <div className="dark:bg-gray-800  h-screen w-screen  ">
      <Sheet color="neutral" sx={{ p: 4 }} className="dark:bg-gray-800">
        <DeleteAccount />
        <Appearance />
      </Sheet>
    </div>
  )
}

export default Setting
