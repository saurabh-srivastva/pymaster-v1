
declare global {
  interface Window {
    loadPyodide: any;
  }
}

let pyodideInstance: any = null;

export const getPyodide = async () => {
  if (pyodideInstance) return pyodideInstance;
  
  pyodideInstance = await window.loadPyodide();
  return pyodideInstance;
};

export const runPythonCode = async (code: string): Promise<{ output: string; error?: string }> => {
  try {
    const pyodide = await getPyodide();
    
    // Capture stdout
    let outputBuffer = "";
    pyodide.setStdout({
      batched: (str: string) => {
        outputBuffer += str + "\n";
      }
    });

    await pyodide.runPythonAsync(code);
    return { output: outputBuffer.trim() };
  } catch (err: any) {
    return { output: "", error: err.message };
  }
};
