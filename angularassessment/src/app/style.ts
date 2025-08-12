import { Imageurl } from "./Constant";

export const style = {
    submit:{
    background: "white",
    color: "black",
    border: "none",
    padding: "7px 20px",
    borderRadius: "25px",
    cursor: "pointer",
    'font-size': "1em",
    'box-shadow':'var(--shadow)'
    },
    submithover: {
        background: "rgba(0,0,0,0.1)",
        color: "black",
        border: "unset",
        padding: "7px 20px",
        borderRadius: "25px",
        cursor: "pointer",
        'font-size': "1em",
    },
    submitleave: {
        background: "white",
        color: "black",
        border: "none",
        padding: "7px 20px",
        borderRadius: "25px",
        cursor: "pointer",
        'font-size': "1em",
        'box-shadow':'var(--shadow)'
    },

    // cancel button base, hover, and leave styles
    cancel: {
        background: "#dc3545",
        color: "#fff",
        border: "none",
        padding: "10px 20px",
        borderRadius: "4px",
        cursor: "pointer",
        fontSize: "16px"
    },
    cancelhover: {
        background: "#a71d2a",
        color: "#fff",
        border: "none",
        padding: "10px 20px",
        borderRadius: "4px",
        cursor: "pointer",
        fontSize: "16px"
    },
    cancelleave: {
        background: "#dc3545",
        color: "#fff",
        border: "none",
        padding: "10px 20px",
        borderRadius: "4px",
        cursor: "pointer",
        fontSize: "16px"
    },

    // clear button base, hover, and leave styles
    clear: {
      background: "white",
      color: "black",
      border: "1px solid black ",
      padding: "7px 20px",
      borderRadius: "25px",
      cursor: "pointer",
      'font-size': "1em",
    },
    clearhover: {
        background: "rgba(0,0,0,0.1)",
        color: "#212529",
        border: "1px solid black",
        padding: "7px 20px",
        borderRadius: "25px",
        cursor: "pointer",
        'font-size': "1em",
    },
    clearleave: {
        background: "white",
        color: "#212529",
        border: "1px solid black",
        padding: "7px 20px",
        borderRadius: "25px",
        cursor: "pointer",
        'font-size': "1em",
    },
    Icon:{
        "Icon":Imageurl+'down.svg',
        "IConSize":"15px"
      },
      Dropdownstyle:{
        "border-radius":"5px",
        "height":"38px",
        border: '1px solid rgb(196, 196, 196)',
        background:'white'
      },
      LabelStyle:{'margin-bottom':'4px','margin-top':'8px','font-weight':'600',color:'rgba(0,0,0,0.4)'},
      DropperStyle:{    border: '1px solid rgb(196, 196, 196)','border-radius':'5px'},
    
      Datepicker:{
        "height": "45px",
        "border-radius": "5px",
        "outline": "unset",
        "padding-left": "10px",
        "border": "var(--border)"
      },
      PageActive:{
        width:'30px',
        background:'var(--body)',
        border:'unset',
        color:'white'
    
      },
      PageInactive:{
        width:'auto',
        "min-width":'20px',
        background:'white',
        border:'var(--border)'
    
      },
      HeadingStyle: {
        background:'var(--color)',
        'border-radius':'5px',
        'color':'white',
        'justify-content':'start',
        'font-size':'17px',
        'font-weight':'600',
        'padding':'10px 10px'
      },
      SearchInput:{
        "height": "40px",
        "border-radius": "5px",
        "width": "95%",
        "outline": "unset",
        "border": "var(--border)"
      },
      datepicker:{
        "height": "38px",
        "border-radius": "5px",
        border: '1px solid rgb(196, 196, 196)',
        padding:'0px 10px',
        "outline": "unset",
      },
      Dropdownlist:{
        "padding": "7px",
        "border-radius":"5px",
        "background-color": "#f9f9f9",
        "margin": "10px",
        'cursor':'pointer'
        
      }
}


