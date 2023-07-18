import { Button, Card, Image } from 'semantic-ui-react'
import { format } from 'date-fns'
function EmployeeShow(props: any) {
  return (
    <div className=" ">
      <div>
        <Card.Group>
          <Card>
            <Card.Content>
              <Image
                floated="right"
                size="mini"
                src="https://react.semantic-ui.com/images/avatar/large/steve.jpg"
              />
              <Card.Header>{props.name}</Card.Header>
              <Card.Meta>{props.position}</Card.Meta>
              <Card.Description>
                <strong>{props.email}</strong>
              </Card.Description>
              <Card.Description>70 hours worked</Card.Description>
              <Card.Description>
                {/*Added at: {format(new Date(), 'dd/MM/YYYY')}*/}
              </Card.Description>
            </Card.Content>
            <Card.Content extra>
              <div className="ui two buttons ">
                <Button basic color="green">
                  Send Message
                </Button>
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
