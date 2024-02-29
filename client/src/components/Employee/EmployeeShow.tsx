import { Button, Card, Image } from 'semantic-ui-react'
import BadgeIcon from '@mui/icons-material/Badge'
import WorkIcon from '@mui/icons-material/Work'
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail'
import MaleIcon from '@mui/icons-material/Male'
import QueryBuilderIcon from '@mui/icons-material/QueryBuilder'
import { IoBusinessOutline } from 'react-icons/io5'
function EmployeeShow(props: any) {
  const deleteEmployee = (_id: any, name: any) => {
    if (
      window.confirm(`Are you sure you want to delete ${name} from Database?`)
    ) {
      fetch('http://localhost:4000/employees/', {
        method: 'DELETE',
        body: JSON.stringify({ employeeId: _id }),
        headers: {
          'Content-Type': 'application/json',
        },
      })
        .then((response) => response.json().then())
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
    <div className="dark:bg-gray-800">
      <Card fluid>
        <Card.Content>
          <Image
            floated="right"
            size="tiny"
            circular
            src="https://react.semantic-ui.com/images/avatar/large/steve.jpg"
          />

          <Card.Header>
            <BadgeIcon />
            {props.name}
          </Card.Header>

          <div className="flex flex-col">
            <div>
              <WorkIcon />
              {props.position}
            </div>
            <div>
              <MaleIcon />
              {props.gender}
            </div>
            <div>
              <IoBusinessOutline />
              {props.company}
            </div>
          </div>

          <div>
            <AlternateEmailIcon />
            {props.email}
          </div>

          <div>
            <QueryBuilderIcon />
            70 hours worked
          </div>
        </Card.Content>

        <Card.Content extra>
          <div className="ui two buttons">
            <Button color="green">Edit</Button>

            <Button basic color="red" onClick={deleteEmployee}>
              Delete
            </Button>
          </div>
        </Card.Content>
      </Card>
    </div>
  )
}

export default EmployeeShow
