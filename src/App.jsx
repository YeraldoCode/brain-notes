import { save } from "@tauri-apps/plugin-dialog";
import { writeTextFile } from "@tauri-apps/plugin-fs";
import { useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ChakraProvider,
  Box,
  Button,
  Container,
  Flex,
  Grid,
  GridItem,
  Heading,
  Textarea,
  Text,
  VStack,
  useColorMode,
  useColorModeValue,
  extendTheme,
  IconButton,
  Tooltip,
  Icon,
} from "@chakra-ui/react";
import { FaMoon, FaSun, FaMagic, FaSave, FaBrain, FaFileAlt } from "react-icons/fa";
import "./App.css";
import theme from "./theme";

// Reemplaza con tu API KEY de Google AI Studio
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

function ThemeToggle() {
  const { colorMode, toggleColorMode } = useColorMode();
  return (
    <Tooltip label={colorMode === "light" ? "Modo Oscuro" : "Modo Claro"}>
      <IconButton
        onClick={toggleColorMode}
        icon={colorMode === "light" ? <FaMoon /> : <FaSun />}
        variant="ghost"
        aria-label="Toggle Theme"
        isRound
        size="lg"
        _hover={{ bg: useColorModeValue("brand.100", "whiteAlpha.200") }}
      />
    </Tooltip>
  );
}

function MainContent() {
  const [input, setInput] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  // Colores dinámicos según el tema
  const bgApp = useColorModeValue("gray.50", "gray.900");
  const colorText = useColorModeValue("gray.800", "gray.100");
  const bgPanel = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const textAreaBg = useColorModeValue("white", "#2d3748");

  // Gradient para el título (Verde Vibrante)
  const titleGradient = useColorModeValue(
    "linear(to-r, brand.500, brand.300)",
    "linear(to-r, brand.200, brand.400)"
  );

  const processWithGemini = async () => {
    if (!input) return;
    setLoading(true);
    try {
      const prompt = `Actúa como un sintetizador de conocimiento para programadores. 
      Analiza el siguiente texto y genera una nota estructurada en Markdown.
      
      REGLAS:
      1. NO uses frases introductorias como "Aquí tienes el resumen" o "Claro". 
      2. Empieza DIRECTAMENTE con un Título (# Título) que describa el contenido.
      3. Extrae snippets de código esenciales.
      4. Incluye reglas lógicas o de arquitectura.
      5. Añade notas rápidas.
      
      Texto a procesar: ${input}`;

      const result = await model.generateContent(prompt);
      setNotes(result.response.text());
    } catch (error) {
      console.error("Gemini API Error Full:", error);
      let errorMessage = `## Error\nNo se pudo conectar con Gemini.\n\nDetalles técnicos: ${error.message || JSON.stringify(error)}`;

      if (error.message.includes("429") || error.message.includes("Quota")) {
        errorMessage = `## ⏳ Límite de uso alcanzado\n\nGoogle indica que has excedido tu cuota gratuita.\n\n**Código de error:** ${error.message}\n\nIntenta esperar un poco más.`;
      }

      setNotes(errorMessage);
    }
    setLoading(false);
  };

  const saveNote = async () => {
    if (!notes) return;
    try {
      // Intentar extraer el título de la primera línea "# Título"
      let defaultName = "BrainNote";
      const titleMatch = notes.match(/^#\s+(.+)$/m);
      if (titleMatch) {
        // Limpiar caracteres no válidos para nombres de archivo
        defaultName = titleMatch[1].trim().replace(/[\\/:*?"<>|]/g, "");
      }

      const filePath = await save({
        defaultPath: `${defaultName}.md`,
        filters: [{ name: "Markdown", extensions: ["md"] }],
      });

      if (filePath) {
        await writeTextFile(filePath, notes);
        alert("Nota guardada con éxito");
      }
    } catch (error) {
      console.error(error);
      alert("Error al guardar la nota ");
    }
  };

  return (
    <Box height="100vh" bg={bgApp} color={colorText} p={4} transition="background 0.2s">
      <Flex justifyContent="space-between" alignItems="center" mb={6}>
        <Flex alignItems="center" gap={3}>
          <Icon as={FaBrain} boxSize={8} color="brand.500" />
          <Heading size="lg" bgGradient={titleGradient} bgClip="text" fontWeight="extrabold">
            Brain Notes
          </Heading>
        </Flex>
        <ThemeToggle />
      </Flex>

      <Grid
        templateColumns={{ base: "1fr", md: "1fr 1fr" }}
        gap={6}
        height="calc(100% - 80px)" // Restar header
      >
        {/* Panel de Entrada */}
        <GridItem display="flex" flexDirection="column" gap={4} overflow="hidden">
          <Text fontWeight="bold" color={useColorModeValue("brand.600", "brand.200")}>
            INPUT: Tutorial / Documentación
          </Text>
          <Textarea
            placeholder="Pega aquí el texto que quieres resumir..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            flex={1}
            resize="none"
            bg={textAreaBg}
            border="1px solid"
            borderColor={borderColor}
            _focus={{ border: "2px solid", borderColor: "brand.400", boxShadow: "0 0 0 1px #57a95b" }}
            p={4}
            fontSize="md"
          />
          <Button
            colorScheme="brand"
            size="lg"
            onClick={processWithGemini}
            isLoading={loading}
            loadingText="Analizando..."
            width="full"
            boxShadow="lg"
            leftIcon={<FaMagic />}
            _hover={{ transform: "translateY(-2px)", boxShadow: "xl" }}
            transition="all 0.2s"
          >
            Sintetizar Notas
          </Button>
        </GridItem>

        {/* Panel de Salida */}
        <GridItem display="flex" flexDirection="column" gap={4} overflow="hidden">
          <Flex justifyContent="space-between" alignItems="center">
            <Text fontWeight="bold" color={useColorModeValue("brand.600", "brand.200")}>
              OUTPUT: Segundo Cerebro
            </Text>
            <Tooltip label="Guardar como Markdown">
              <IconButton
                colorScheme="brand"
                variant="outline"
                size="sm"
                onClick={saveNote}
                isDisabled={!notes}
                icon={<FaSave />}
                aria-label="Guardar nota"
              />
            </Tooltip>
          </Flex>
          <Box
            flex={1}
            bg={bgPanel}
            p={6}
            borderRadius="lg"
            overflowY="auto"
            className="markdown-content"
            boxShadow="sm"
            border="1px solid"
            borderColor={borderColor}
          >
            {!notes ? (
              <Flex height="100%" alignItems="center" justifyContent="center" color="gray.500" flexDirection="column" gap={2}>
                <Icon as={FaBrain} boxSize={12} opacity={0.3} />
                <Text>El resultado aparecerá aquí</Text>
              </Flex>
            ) : (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{notes}</ReactMarkdown>
            )}
          </Box>
        </GridItem>
      </Grid>
    </Box>
  );
}

function App() {
  return (
    <ChakraProvider theme={theme}>
      <MainContent />
    </ChakraProvider>
  );
}

export default App;