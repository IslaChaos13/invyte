import { useState } from 'react';
import { data } from 'react-router-dom';

const BASE_URL = 'http://localhost:8000/api';

export default function EditUser(){
   const [ editUser, setEditUser ] = useState(null);
   const [ editStatus, setEditStatus ] = useState('idle');
   const [ editError, setEditError ] = useState(null);
   const [ isEditing, setIsEditing ] = useState(false);

   function startEditing() {
    setIsEditing(true)
   };

   function cancelEditing() {
    setIsEditing(false)
   };

   async function handleEditSubmit(e) {
    e.preventDefault();
    
    if(!editUser)return;

    setEditStatus('submitting')
    setEditError(null);

    try {
      const response = await fetch(`${BASE_URL}/auth/${editUser.id}`, {
              method: 'PUT',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify(editUser)
      });

      const updated = data.user || editUser;
      onUserUpdated?.(updated);
      setEditUser(updated);
      setIsEditing(false)
  
    } catch (error) {
      setEditError(error.message);
    } finally {
      setEditStatus('idle');
    }
   }
   return {
    startEditing,
    cancelEditing,
    handleEditSubmit,
   }

}