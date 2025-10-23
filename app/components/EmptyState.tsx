import { icons } from 'lucide-react';
import React, { FC } from 'react'

interface EmptyState {
    IconComponents: keyof typeof icons;
    sm?:boolean
    message: string

}

const EmptyState : FC<EmptyState> = ({IconComponents, message, sm}) => {

    const SelectIcon = icons[IconComponents]
  return (
    <div className={`${sm ? 'my-4': 'my-40' } w-full h-full flex justify-center items-center flex-col `}>
       <div className='wiggle-animation'>
        <SelectIcon strokeWidth={1} className={`${sm ? 'w-20 h-20' : 'w-40 h-40'} text-accent`} />
        <p>{message}</p>
       </div>
    </div>
  )
}

export default EmptyState
