import React, { useState } from 'react'
import { savePageName } from '../action'


interface settingModalsProps {
    email?:string
    pageName:string | null
    onPageNameChange: (newPageName :string ) => void
}

const SettingModals: React.FC<settingModalsProps> = ({email, pageName, onPageNameChange}) => {

    const [newPage, setNewPage] = useState('')
    const [loading, setLoading] = useState<boolean>(false)

    const handleSave  = async () => {
        if(newPage != ""){
            setLoading(true

            )
            try {
                if(email) {

                await savePageName(email, newPage)
                onPageNameChange(newPage)
                setNewPage('')
                setLoading(false)
            }
                
            } catch (error) {

                console.error(error)
                
            }

            
            
           
        }
    }


  return (
            <dialog id="my_modal_3" className="modal">
                <div className="modal-box">
                    <form method="dialog">
                    {/* if there is a button in form, it will close the modal */}
                    <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
                    </form>
                    <h3 className="font-bold text-lg">Paramètre</h3>
                    <label className='form-control w-full'>
                        <div className='label'>
                            <span className='label-text'>
                                le nom de votre Page ce n'est pas modifiable
                            </span>

                        </div>

                        {pageName ? (
                            <div>
                                <div className='badge badge-accent'>
                                    {pageName}

                                </div>
                            </div>
                        ) : (
                            <div className='space-x-2'>
                                <input type="text" placeholder='nom de votre Page' className='input input-bordered input-sm w-fill' value = {newPage} onChange={(e) => setNewPage(e.target.value)} disabled={loading} /> 
                                <button className='btn btn-sm w-fit btn-accent' onClick={handleSave} disabled={loading}>
                                    
                                {loading ? "Enregistrement..." : "Enregistrer"}
                                </button>

                            </div>
                        )}

                    </label>
                </div>
            </dialog>
  )
}

export default SettingModals
