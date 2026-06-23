function PawPetLogo({ size = 48, className = '' }) {
  return (
    <img
      src="/logo-pawpet.png"
      alt="PawPet"
      width={size}
      height={size}
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        borderRadius: '12px'
      }}
    />
  )
}

export default PawPetLogo