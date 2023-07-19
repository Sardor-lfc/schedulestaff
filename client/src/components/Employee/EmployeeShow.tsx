import { Button, Card, Image } from 'semantic-ui-react'
import BadgeIcon from '@mui/icons-material/Badge'
import WorkIcon from '@mui/icons-material/Work'
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail'
import MaleIcon from '@mui/icons-material/Male'
import QueryBuilderIcon from '@mui/icons-material/QueryBuilder'
function EmployeeShow(props: any) {
  return (
    <div className=" ">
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

                <Button basic color="red">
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
