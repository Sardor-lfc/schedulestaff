import Button from '@mui/material/Button'

import { Link } from 'react-router-dom'

function CompanyShow(props: any) {
  //
  const deleteCompany = (_id: any, companyName: any) => {
    if (
      window.confirm(
        `Are you sure you want to delete ${companyName} from Database?`,
      )
    ) {
      fetch('http://localhost:4000/company', {
        method: 'DELETE',
        body: JSON.stringify({ companyId: _id }),
        headers: {
          'Content-Type': 'application/json',
        },
      })
        .then((response) => response.json())
        .then((data) => {
          console.log(data)
        })
        .catch((error) => {
          console.error('Error:', error)
        })
    } else {
      // Handle the case when the user cancels the deletion
    }
  }

  return (
    <div className="">
      <table className=" ">
        <tbody>
          <tr>
            <td className=" ">
              <div className="flex items-center">
                <div className="flex-shrink-0 w-10 h-10">
                  <img
                    className="w-full h-full rounded-full"
                    src="https://d2q79iu7y748jz.cloudfront.net/s/_squarelogo/256x256/12e3807a80b1b83bed79c454f7c60dab"
                    alt="Company Logo"
                  />
                </div>
                <div className="ml-3">
                  <p className="text-gray-900 font-semibold">
                    {props.companyName}
                  </p>
                  <p className="text-gray-600">{props._id}</p>
                </div>
              </div>
            </td>
            <td className="px-5 py-5 border-b border-gray-200">
              <p className="text-gray-900 font-semibold">{props.companyCity}</p>
              <p className="text-gray-600">{props.companyCountry}</p>
            </td>
            <td className="px-5 py-5 border-b border-gray-200">
              <p className="text-gray-900">{props.companyDate}</p>
            </td>
            <td className="px-5 py-5 border-b border-gray-200">
              <span className="inline-block px-3 py-1 font-semibold text-green-900 bg-green-200 rounded-full">
                {props.companyCategory}
              </span>
            </td>
            <td className="px-10 py-5 border-b border-gray-200 text-right">
              <div className="flex items-center justify-end space-x-2">
                {props._id && (
                  <div>
                    <Link className="edit-button" to={`/edit/${props._id}`}>
                      Edit
                    </Link>
                  </div>
                )}
                <Button
                  variant="contained"
                  color="error"
                  onClick={() => deleteCompany(props.id, props.companyName)}
                >
                  Delete
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export default CompanyShow
