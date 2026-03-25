import { useState, useRef, useEffect } from "react";
import { Search, X, Loader2, Check } from "lucide-react";
import { ProfesionalServices } from "../../../../../api/services/profesionalServices";

function ProfesionalInput({ form, setForm }) {
	const [query, setQuery] = useState("");
	const [resultados, setResultados] = useState([]);
	const [loading, setLoading] = useState(false);
	const [showDropdown, setShowDropdown] = useState(false);
	const [selectedProfesional, setSelectedProfesional] = useState(null);
	const debounceTimeout = useRef(null);
	const containerRef = useRef(null);
	const inputRef = useRef(null);

	const buscarProfesionales = async (texto) => {
		if (!texto.trim()) {
			setResultados([]);
			setShowDropdown(false);
			return;
		}

		setLoading(true);
		try {
			const res = await ProfesionalServices.buscarProfesionalPorNombreDocumento(texto);
			const profesionalesArray = res.flat();
			setResultados(profesionalesArray);
			setShowDropdown(true); // Siempre mostrar dropdown si intentamos buscar
		} catch (error) {
			console.error("Error buscando profesionales:", error);
			setResultados([]);
		} finally {
			setLoading(false);
		}
	};

	const handleBuscarExterno = async () => {
		if (!query.trim()) return;

		setLoading(true);
		try {
			const res = await ProfesionalServices.buscarProfesionalPorNombreKubapp(query);
			const profesionalesArray = res.flat();
			setResultados(profesionalesArray);
			setShowDropdown(profesionalesArray.length > 0);
			if (profesionalesArray.length === 0) {
				alert("No se encontró el profesional en servicios externos");
			}
		} catch (error) {
			console.error("Error en búsqueda externa:", error);
			alert("Error al conectar con servicios externos");
		} finally {
			setLoading(false);
		}
	};

	const handleChange = (e) => {
		const valor = e.target.value;
		setQuery(valor);
		setSelectedProfesional(null);

		clearTimeout(debounceTimeout.current);
		debounceTimeout.current = setTimeout(() => {
			buscarProfesionales(valor);
		}, 350);
	};

	const handleSelect = (profesional) => {
		setQuery(`${profesional.nombre} (${profesional.cedula})`);
		setSelectedProfesional(profesional);
		setForm({ ...form, profesional_id: profesional.id });
		setShowDropdown(false);
	};

	const clearInput = () => {
		setQuery("");
		setSelectedProfesional(null);
		setForm({ ...form, profesional_id: "" });
		setResultados([]);
		setShowDropdown(false);
		inputRef.current?.focus();
	};

	const handleFocus = () => {
		if (query) {
			setShowDropdown(true);
		}
	};

	// Click fuera cierra dropdown
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (containerRef.current && !containerRef.current.contains(event.target)) {
				setShowDropdown(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	useEffect(() => {
		return () => clearTimeout(debounceTimeout.current);
	}, []);

	// Limpiar el componente si el form state se vacía externamente (ej: al enviar)
	useEffect(() => {
		if (!form.profesional_id) {
			setQuery("");
			setSelectedProfesional(null);
			setResultados([]);
			setShowDropdown(false);
		}
	}, [form.profesional_id]);

	return (
		<div className="relative mb-4" ref={containerRef}>
			<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
				Profesional
			</label>

			<div className="relative flex items-center">
				<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />

				<input
					ref={inputRef}
					type="text"
					value={query}
					onChange={handleChange}
					onFocus={handleFocus}
					placeholder="Buscar por nombre o cédula..."
					className="w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-200 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
				/>

				{loading && (
					<Loader2 className="absolute right-10 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 animate-spin" />
				)}

				{query && !loading && (
					<button
						type="button"
						onClick={clearInput}
						className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
					>
						<X className="w-4 h-4" />
					</button>
				)}
			</div>

			{/* Dropdown */}
			{showDropdown && query && (
				<div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg dark:shadow-gray-900 overflow-y-auto max-h-60">
					{resultados.length > 0 ? (
						resultados.map((profesional) => (
							<button
								key={profesional.id}
								type="button"
								onClick={() => handleSelect(profesional)}
								className="w-full px-4 py-2 text-left hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-b-0"
							>
								<div className="font-medium text-gray-900 dark:text-white">{profesional.nombre}</div>
								<div className="text-sm text-gray-500 dark:text-gray-400">{profesional.cedula}</div>
							</button>
						))
					) : !loading ? (
						<div className="p-4 text-center">
							<div className="text-gray-500 dark:text-gray-400 mb-3">No se encontraron profesionales localmente</div>
							<button
								type="button"
								onClick={handleBuscarExterno}
								className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
							>
								<Search className="w-4 h-4 mr-2" />
								Buscar desde servicios externos
							</button>
						</div>
					) : null}
				</div>
			)}
		</div>
	);
}

export default ProfesionalInput;
 