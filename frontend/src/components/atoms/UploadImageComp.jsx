import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast';
import { apiPost } from '../../services/apiServices'
import { MdDelete } from 'react-icons/md';
import Image from 'next/image';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL

const UploadImageComp = ({ selectMultiple = false, setImages = () => { }, acceptType = 'image', currentData = null,error='' }) => {
  const [mainImage, setMainImage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleImageChange = async (event) => {
    const files = event.target.files;
    const formData = new FormData()
    // Append all files to the FormData object
    Array.from(files).forEach((file) => {
      formData.append('files', file);
    });
    try {

      setIsLoading(true)
      const result = await apiPost(`${BASE_URL}/api/upload/s3`, formData)
      setMainImage(result?.urls)
      if (selectMultiple) {
        // insert all images along with the previous images
        setImages([...mainImage, ...result.urls])
      } else {
        setImages(result.urls[0])
      }
      setIsLoading(false)
    } catch (error) {
      setIsLoading(false)
      toast.error('image not uploaded')
    }
  };

  const handleDeleteImage = (index) => {
    const result = mainImage.filter((item, ind) => ind !== index)
    setMainImage(result);
  }

  const renderUploadUI = () => {
    if (acceptType === 'image') {
      return (
        <>
          <Image src="https://icons.veryicon.com/png/o/miscellaneous/linear/camera-265.png" alt="Upload" width={64} height={64} />
          <h2 >Add Photo</h2>
          <input
            accept="image/*"
            multiple={selectMultiple}
            disabled={!selectMultiple && mainImage?.length > 0}
            id="file-upload"
            type="file"
            onChange={handleImageChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
        </>
      )
    } else if (acceptType === 'pdf') {
      return (
        <>
          <Image src="https://indlay-assets.s3.ap-south-1.amazonaws.com/important/upload_icon.png" alt="Upload" width={64} height={64} />
          <h2>Add PDF</h2>
          <input
            accept="application/pdf"
            multiple={selectMultiple}
            disabled={mainImage?.length > 0}
            id="file-upload"
            type="file"
            onChange={handleImageChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
        </>
      )
    }

  }

  useEffect(() => {
    if (currentData) {
      if (selectMultiple) {
        setMainImage(currentData)
      } else {
        setMainImage([currentData])
      }
    }
  }, [currentData])

  return (
    <React.Fragment>

    <div className="flex items-center gap-4 mr-4">
      <label
        htmlFor="file-upload"
        className={`${mainImage.length > 0 ? 'bg-gray-600/30 text-gray-400' : ' bg-gray-100 text-[#022D42]'} relative cursor-pointer flex flex-col justify-center items-center gap-2 px-4 py-2  rounded-lg`}
      >
        {renderUploadUI()}
      </label>
      {isLoading ? <div className="w-[110px] relative grid place-content-center h-[110px] bg-gray-200 rounded-lg overflow-hidden">
        <div className="w-6 h-6 border-b-0 rounded-full animate-spin border-2 border-gray-800">

        </div>
      </div> :
        mainImage?.length > 0 && mainImage?.map((image, index) => (
          <div key={index} className="w-[110px] relative h-[110px] bg-gray-400 rounded-lg overflow-hidden">
            {acceptType === 'image' ? <Image className="w-full h-full" src={image} alt="image" width={110} height={110} /> : <Image src="https://indlay-assets.s3.ap-south-1.amazonaws.com/important/pdf_icon.png"  alt="pdf" width={50} height={50} className='text-center' />}
            {/* <img className="w-full h-full" src={image} alt="attachment" /> */}
            <MdDelete onClick={() => handleDeleteImage(index)} className='absolute top-2 right-2 text-red-400 cursor-pointer text-xl' />
          </div>
        ))
      }
    </div>
    {error && <p className='text-sm text-red-600'>{error}</p>}
    </React.Fragment>
  )
}

export default UploadImageComp
