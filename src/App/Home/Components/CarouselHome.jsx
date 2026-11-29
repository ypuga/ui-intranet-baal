import React, { useEffect, useState } from 'react';
import { ArrowBackIosNew, ArrowForwardIos } from '@mui/icons-material';
import { Box, IconButton } from '@mui/material';
import * as carouselAssets from '../../../assets/Carousel';

const images = carouselAssets.images;

const CarouselHome = () => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (isPaused) return undefined;
        const interval = setInterval(() => {
            setActiveIndex((current) => (current + 1) % images.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [isPaused]);

    const changeSlide = (direction) => {
        setActiveIndex((current) => (current + direction + images.length) % images.length);
    };

    return (
        <Box
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            sx={{
                width: '100%',
                position: 'relative',
                overflow: 'hidden',
                borderRadius: { xs: 2, sm: 3 },
                bgcolor: '#e8eef5',
                boxShadow: '0 10px 28px rgba(25, 55, 90, 0.12)',
                '&:focus-within .carousel-control': { opacity: 1 },
            }}
        >
            <Box
                component="img"
                src={images[activeIndex]}
                alt={`Promoción ${activeIndex + 1} de ${images.length}`}
                sx={{
                    width: '100%',
                    height: 'auto',
                    maxHeight: 'none',
                    display: 'block',
                    objectFit: 'contain',
                    transition: 'opacity 250ms ease',
                }}
            />
            <IconButton
                className="carousel-control"
                aria-label="Ver promoción anterior"
                onClick={() => changeSlide(-1)}
                sx={{
                    position: 'absolute', top: '50%', left: { xs: 10, sm: 18 }, transform: 'translateY(-50%)',
                    color: 'common.white', bgcolor: 'rgba(12, 35, 60, 0.58)', opacity: { xs: 1, sm: 0.8 },
                    backdropFilter: 'blur(5px)', transition: 'all 160ms ease',
                    '&:hover': { bgcolor: 'rgba(12, 35, 60, 0.82)', transform: 'translateY(-50%) scale(1.05)' },
                }}
            >
                <ArrowBackIosNew fontSize="small" />
            </IconButton>
            <IconButton
                className="carousel-control"
                aria-label="Ver siguiente promoción"
                onClick={() => changeSlide(1)}
                sx={{
                    position: 'absolute', top: '50%', right: { xs: 10, sm: 18 }, transform: 'translateY(-50%)',
                    color: 'common.white', bgcolor: 'rgba(12, 35, 60, 0.58)', opacity: { xs: 1, sm: 0.8 },
                    backdropFilter: 'blur(5px)', transition: 'all 160ms ease',
                    '&:hover': { bgcolor: 'rgba(12, 35, 60, 0.82)', transform: 'translateY(-50%) scale(1.05)' },
                }}
            >
                <ArrowForwardIos fontSize="small" />
            </IconButton>
            <Box sx={{ position: 'absolute', bottom: 14, left: 0, right: 0, display: 'flex', gap: 0.75, justifyContent: 'center' }}>
                {images.map((_, index) => (
                    <Box
                        key={index}
                        component="button"
                        aria-label={`Mostrar promoción ${index + 1}`}
                        aria-current={activeIndex === index ? 'true' : undefined}
                        onClick={() => setActiveIndex(index)}
                        sx={{
                            border: 0, p: 0, cursor: 'pointer', height: 7,
                            width: activeIndex === index ? 26 : 7, borderRadius: 99,
                            bgcolor: activeIndex === index ? 'common.white' : 'rgba(255,255,255,0.65)',
                            boxShadow: '0 1px 5px rgba(0,0,0,0.25)', transition: 'width 180ms ease',
                        }}
                    />
                ))}
            </Box>
        </Box>
    );
};

export default CarouselHome;
