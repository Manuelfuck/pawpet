function Boton(props) {

    return (

        <button onClick={props.alHacerClick}>

            {props.texto}

        </button>

    )

}

export default Boton