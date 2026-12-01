import React, { useEffect } from 'react'
import { useState } from 'react';
import toast from 'react-hot-toast';
import { MdOutlineDeleteOutline } from 'react-icons/md';
import { apiPost } from '../../services/apiServices'
import Image from 'next/image';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL


const UploadImageVersionTwoComp = ({ selectMultiple = false, setImages = () => { }, acceptType = 'image', currentData = null,error='' }) => {
    const [inputImages, setInputImages] = useState([]);
    const [selectedImage, setSelectedImage] = useState('');
    const [isLoading, setIsLoading] = useState('');

    const handleImageChange = async (event) => {
        const files = Array.from(event.target.files);
        const formData = new FormData();
        Array.from(files).forEach((file) => {
            formData.append('files', file);
        });
        try {
            setIsLoading(true)
            const result = await apiPost(`${BASE_URL}/api/upload/s3`, formData)
            setInputImages(result.urls);
            setSelectedImage(result.urls[0])
            if (selectMultiple) {
                setImages([...inputImages, ...result.urls])
            } else {
                setImages(result.urls[0]);
            }
            setIsLoading(false)
        } catch (error) {
            setIsLoading(false);
            toast.error('image not uploaded');
        }
    };

    const handleDeleteImage = (image) => {
        setInputImages((prevImages) => {
            const updatedImages = prevImages.filter((img) => img !== image);
            if (updatedImages.length > 0) {
                setSelectedImage(updatedImages[0]);
            } else {
                setSelectedImage(null);
            }
            return updatedImages;
        });
    };

    
      useEffect(() => {
        if (currentData) {
          if (selectMultiple) {
            setInputImages(currentData)
            setSelectedImage(currentData[0])
          } else {
            setInputImages(currentData[0])
            setSelectedImage(currentData[0])
          }
        }
      }, [currentData])

    return (

        <React.Fragment>
            <h1 className="text-2xl font-bold">Photos</h1>
            <div className='w-ful relative h-[500px] bg-gray-200 rounded-xl  flex items-end overflow-hidden'>
                {isLoading && <div className='w-6 h-6 border-2 border-gray-800 rounded-full animate-spinner-linear-spin border-b-0 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'></div>}
                {inputImages.length > 0 && <img className='w-full h-full object-cover' src={selectedImage} alt="background image" />}
                <div className={`absolute ${inputImages.length > 0 ? 'bg-gray-600/50' : 'bg-transparent'} top-0 left-0 w-full h-full z-50 flex items-end p-2 `}>

                    {/* REMOVE IMAGE */}
                    {inputImages.length > 0 && <div onClick={() => handleDeleteImage(selectedImage)} className='bg-white p-2 rounded-full absolute right-5 top-5 cursor-pointer'>
                        <MdOutlineDeleteOutline size={36} />
                    </div>}

                    {/* UPLOAD IMAGES SECTION */}
                    <div className="flex items-center mr-4">
                        <label
                            htmlFor="file-upload"
                            className={`${inputImages.length > 0 ? 'bg-gray-600/30 text-gray-400' : ' bg-[#fefefe] text-[#022D42]'} relative cursor-pointer flex flex-col justify-center items-center gap-2 px-4 py-2  rounded-lg`}
                        >
                            <img
                                src="https://icons.veryicon.com/png/o/miscellaneous/linear/camera-265.png"
                                alt="Upload"
                                className="w-16 h-16"
                            />
                            <h2 >Add Photo</h2>
                            <input
                                disabled={inputImages.length > 0}
                                id="file-upload"
                                type="file"
                                multiple={true}
                                onChange={handleImageChange}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                        </label>
                    </div>

                    {/* SELECTED IMAGES SECTION */}
                    {!isLoading && <div className='flex gap-4'>
                        {
                            inputImages?.length > 0 && inputImages?.map((image, index) => (
                                <div key={index} onClick={() => setSelectedImage(image)} className={`w-28 h-28 rounded-lg bg-gray-400 overflow-hidden cursor-pointer  ${selectedImage === image && 'border-gray-800 border-4'}`}>
                                    <Image className='w-full h-full object-cover' src={image} alt='image' width={112} height={112}/>
                                </div>
                            ))
                        }
                    </div>}
                </div>
            </div>
            {error && <p className='text-sm text-red-600'>{error}</p>}
        </React.Fragment>
    )
}

export default UploadImageVersionTwoComp
