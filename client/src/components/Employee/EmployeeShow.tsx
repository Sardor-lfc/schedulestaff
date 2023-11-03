import { Button, Card, Image } from 'semantic-ui-react'
import BadgeIcon from '@mui/icons-material/Badge'
import WorkIcon from '@mui/icons-material/Work'
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail'
import MaleIcon from '@mui/icons-material/Male'
import QueryBuilderIcon from '@mui/icons-material/QueryBuilder'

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
      <div>
        <Card.Group>
          <Card className="w-50">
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

              <div className="flex flex-col w-18">
                <div>
                  <WorkIcon />
                  {props.position}
                </div>
                <div>
                  <MaleIcon />
                  {props.gender}
                </div>
              </div>
              <div className="">
                <AlternateEmailIcon />
                {props.email}
              </div>
              <div>
                <QueryBuilderIcon />
                70 hours worked
              </div>
              <div>{/*Added at: {format(new Date(), 'dd/MM/YYYY')}*/}</div>
            </Card.Content>
            <Card.Content extra>
              <div className="ui two buttons">
                <Button color="green">Edit</Button>

                <Button
                  basic
                  color="red"
                  onClick={() => deleteEmployee(props.id, props.name)}
                >
                  Delete
                </Button>
              </div>
            </Card.Content>
          </Card>
        </Card.Group>
      </div>
    </div>
  )
}

export default EmployeeShow
