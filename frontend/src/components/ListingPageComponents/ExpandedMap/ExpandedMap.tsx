"use client";
import React, { useEffect, useState } from "react";
import { GoogleMap, useJsApiLoader, OverlayView } from "@react-google-maps/api";
import { PropertiesDataInterface } from "@/utils/allInterfaces";
import { motion } from "framer-motion";

interface Props {
    backToListing: () => void;
    propertyList: PropertiesDataInterface[];
    onPropertyClick: (index: number) => void;
}

const containerStyle = {
    width: "100%",
    height: "100%",
};

interface Coords {
    lat: number;
    lng: number;
}

const apiKey = "AIzaSyAaStiuLK-4UnoppS7ZcEqNnuE10Lpanvo";

const ExpandedMap = ({ propertyList, onPropertyClick }: Props) => {
    const [locations, setLocations] = useState<{ coords: Coords; price: number; name: string; lat: number; lng: number; mainImage: string }[]>([]);
    const [defaultCenter, setDefaultCenter] = useState<Coords>({ lat: 0, lng: 0 });
    const [hoveredLocation, setHoveredLocation] = useState<{ [key: string]: { lat: number; lng: number; name: string; price: number; mainImage: string; position: { x: number; y: number } } } | null>(null);

    useEffect(() => {
        if (propertyList?.length > 0) {
            setDefaultCenter({
                lat: propertyList[0].lat,
                lng: propertyList[0].lng,
            });

            setLocations(
                propertyList.map((property) => ({
                    coords: {
                        lat: property.lat,
                        lng: property.lng,
                    },
                    price: property.price,
                    name: property.title,
                    lat: property.lat,
                    lng: property.lng,
                    mainImage: property.mainImage
                }))
            );
        }
    }, [propertyList]);

    // Load Google Maps API
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: apiKey,
    });

    const handleMouseOver = (lat: number, lng: number, name: string, price: number, mainImage: string, event: React.MouseEvent, index: string) => {
        const position = { x: event.clientX, y: event.clientY };
        setHoveredLocation(prevState => ({
            ...prevState,
            [index]: { lat, lng, name, price, position, mainImage }
        }));
    };

    const handleMouseOut = (index: string) => {
        setHoveredLocation(prevState => {
            const newState = { ...prevState };
            delete newState[index];
            return newState;
        });
    };

    const handleClick = (index: number) => {
        onPropertyClick(index);
    };

    if (!isLoaded) return <div>Loading...</div>;

    return (
        <div className="min-w-full h-[674px] pb-5 lg:pb-0 relative">
            <GoogleMap mapContainerStyle={containerStyle} center={defaultCenter} zoom={5}>
                {locations.map((loc, index) => (
                    <OverlayView
                        key={index}
                        position={loc.coords}
                        mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
                    >
                        <div
                            className={`p-2 text-[12px] text-nowrap font-bold bg-white min-w-fit text-blue-600 shadow-lg rounded-full text-center hover:scale-105 duration-200`}
                            style={{
                                position: "relative",
                                top: "-30px",
                                left: "-30px",
                            }}
                            onMouseOver={(event) => handleMouseOver(loc.lat, loc.lng, loc.name, loc.price, loc.mainImage, event, String(index))}
                            onMouseOut={() => handleMouseOut(String(index))}
                            onClick={() => handleClick(index)}
                        >
                            Rs. {loc.price}

                            <div
                                style={{
                                    position: "absolute",
                                    bottom: "-9px",
                                    left: "50%",
                                    transform: "translateX(-50%)",
                                    width: "0",
                                    height: "0",
                                    borderLeft: "5px solid transparent",
                                    borderRight: "5px solid transparent",
                                    borderTop: "10px solid white",
                                }}
                            />
                        </div>
                    </OverlayView>
                ))}
                {hoveredLocation && Object.keys(hoveredLocation).map((key) => (
                    <motion.div
                        className="absolute min-w-[400px] z-10 flex gap-2 bg-white px-3 py-2 shadow-lg rounded-lg pointer-events-none"
                        style={{
                            position: "absolute",
                            top: hoveredLocation[key].position.y - 100,
                            left: hoveredLocation[key].position.x - 100,
                            transform: "translate(-50%, -100%)",
                            minWidth: 'fit-content',
                        }}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                        key={key}
                    >
                        <img className="w-20 h-16 object-cover rounded-xl" src={`${hoveredLocation[key]?.mainImage}`} alt="" />
                        <div >
                            <p className="text-[12px] ">{hoveredLocation[key].name}</p>
                            <p className="text-[12px] text-nowrap">Rs.{hoveredLocation[key].price}</p>
                        </div>
                    </motion.div>
                ))}
            </GoogleMap>
        </div>
    );
};

export default ExpandedMap;
