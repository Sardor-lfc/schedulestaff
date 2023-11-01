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
    <div className="flex justify-between content-center items-center border outline-1 border-solid rounded-md p-1 shadow-md mt-6">
      <table className="table w-full md:w-auto">
        <thead>
          <tr>
            <th>Company Name</th>
            <th>City</th>
            <th>Registered Date</th>
            <th>Category</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>
              <div className="flex items-center">
                <div className="w-10 h-10">
                  <img
                    className="w-full h-full rounded-full"
                    src="https://d2q79iu7y748jz.cloudfront.net/s/_squarelogo/256x256/12e3807a80b1b83bed79c454f7c60dab"
                    alt="Company Logo"
                  />
                </div>
                {props.companyName}
              </div>
            </td>
            <td>{props.companyCity}</td>
            <td>{props.companyRegisteredDate}</td>
            <td>{props.companyCategory}</td>
          </tr>
        </tbody>
      </table>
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
    </div>
  )
}

export default CompanyShow
