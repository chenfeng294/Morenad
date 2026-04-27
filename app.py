import gradio as gr
import os

def modelscope_quickstart(name): 
    return "Welcome to modelscope, " + name + "!!" 

demo = gr.Interface(fn=modelscope_quickstart, inputs="text", outputs="text")

# For Vercel deployment
app = demo.app

if __name__ == "__main__":
    port = int(os.getenv("PORT", 7860))
    demo.launch(server_name="0.0.0.0", server_port=port)
