import { Button, Card, Image } from 'semantic-ui-react'
import EmployeeForm from './EmployeeForm'
import { useEffect } from 'react'

function Employees(props: any) {
  //useEffect(() => {
  //  fetch('http://localhost:4000/employee').then((response) => {
  //    response.json().then((Employees) => {
  //      console.log(Employees)
  //    })
  //  })
  //}, [])
  return (
    <div className="container pl-10">
      <div className="pt-5">
        <h2>Employee Details</h2>
      </div>
      <div>
        <div className="flex pt-5 pb-5">
          <div className="relative ml justify-end">
            <div className="font-bold">Company Name</div>
            <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-40">
              <option className="cursor-pointer bg-black-900  " value="DPD">
                DPD
              </option>
              <option
                className="bg-black-900 cursor-pointer"
                value="Royal Mail"
              >
                Royal Mail
              </option>
              <option className="bg-black-900 cursor-pointer" value="Google">
                Google
              </option>
            </select>
          </div>
          <div className="relative ml-10 justify-end">
            <div className="font-bold">Gender</div>
            <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-40">
              <option className="cursor-pointer bg-black-900  " value="Male">
                Male
              </option>
              <option className="bg-black-900 cursor-pointer" value="Female">
                Female
              </option>
              <option className="bg-black-900 cursor-pointer" value="Female">
                Female
              </option>
            </select>
          </div>
          <div className="relative ml-10 justify-end">
            <div className="font-bold">By Role</div>
            <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-60">
              <option
                className="cursor-pointer bg-black-900  "
                value="Software Engineer"
              >
                Software Engineer
              </option>
              <option className="bg-black-900 cursor-pointer" value="Designer">
                Designer
              </option>
              <option
                className="bg-black-900 cursor-pointer"
                value="Warehouse Operative"
              >
                Warehouse Operative
              </option>
            </select>
          </div>
          <div className="relative ml-10 justify-end">
            <div className="font-bold">Add</div>
            <EmployeeForm />
          </div>
        </div>
        <Card.Group>
          <Card>
            <Card.Content>
              <Image
                floated="right"
                size="mini"
                src="https://react.semantic-ui.com/images/avatar/large/steve.jpg"
              />
              <Card.Header>Steve Sanders</Card.Header>
              <Card.Meta>Manager</Card.Meta>
              <Card.Description>
                <strong>stevesanders@gmail.com</strong>
              </Card.Description>
              <Card.Description>70 hours worked</Card.Description>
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

export default Employees
