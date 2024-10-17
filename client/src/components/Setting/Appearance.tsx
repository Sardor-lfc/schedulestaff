import DarkMode from './colors/DarkMode'
import PrimaryColor from './colors/PrimaryColor'
import SecondaryColor from './colors/SecondaryColor'
function Appearance() {
  return (
    <div className="dark:bg-gray-800">
      <PrimaryColor />
      <SecondaryColor />
      <DarkMode  />
    </div>
  )
}

export default Appearance
