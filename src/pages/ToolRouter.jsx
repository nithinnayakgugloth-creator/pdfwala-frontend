import { useParams } from "react-router-dom";
import ToolPage from "./ToolPage";
import ImageToolPage, { isImageTool } from "./ImageToolPage";
import ConversionToolPage, { isConversionTool } from "./ConversionToolPage";
import { tools } from "../utils/tools";
import ESignPDF from "./ESignPDF";
import OptimizePDF from "./OptimizePDF";

export default function ToolRouter() {
  const { toolId } = useParams();
  const tool = tools.find((item) => item.id === toolId);

  if (!tool) {
    return <div className="tool-not-found">Tool not found.</div>;
  }

  if (isImageTool(toolId)) {
    return <ImageToolPage tool={tool} />;
  }

  if (isConversionTool(toolId)) {
    return <ConversionToolPage tool={tool} />;
  }

  if (toolId === "esign-pdf") {
    return <ESignPDF tool={tool} />;
  }

  if (toolId === "lossless-pdf-optimizer") {
    return <OptimizePDF tool={tool} />;
  }

  return <ToolPage />;
}