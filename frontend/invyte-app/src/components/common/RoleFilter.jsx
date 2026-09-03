export function RoleFilter({
  selectedRole,
  setSelectedRole,
  roles
}){
  const handleRoleChange = (event) =>{
    setSelectedRole(event.target.value)
  };

  return(
    <div className='flex justify-end'>
    <select className='select select-secondary'
      value={selectedRole}
      onChange={handleRoleChange}
    >
         <option value='All'>All</option>
      {roles.map((role)=> (
        <option key={role} value={role}>{role.charAt(0).toUpperCase() + role.slice(1)}</option>
      ))}
      
      </select>
      </div>
  )
}