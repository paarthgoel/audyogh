import React from 'react'
import { TimelineComponent, ItemDirective, ItemsDirective } from '@syncfusion/ej2-react-layouts'
const TimeLine = () => {
    return (
        <div className='bg-red-700'>
            <TimelineComponent>
                <ItemsDirective>
                    <ItemDirective>1</ItemDirective>
                    <ItemDirective>1</ItemDirective>
                    <ItemDirective>1</ItemDirective>
                    <ItemDirective>1</ItemDirective>
                    <ItemDirective>1</ItemDirective>
                </ItemsDirective>
            </TimelineComponent>
        </div>
    )
}

export default TimeLine
