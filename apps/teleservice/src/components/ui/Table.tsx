import { fr } from "@codegouvfr/react-dsfr";
import {
	Table as DsfrTable,
	type TableProps,
} from "@codegouvfr/react-dsfr/Table";
import {
	type ColumnDef,
	createPaginatedRowModel,
	flexRender,
	metaHelper,
	type RowData,
	rowPaginationFeature,
	type TableOptions,
	tableFeatures,
	useTable,
} from "@tanstack/react-table";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useState } from "react";
import { tss } from "tss-react";
import { Pagination } from "./Pagination";

export const tableFeaturesConfig = tableFeatures({
	rowPaginationFeature,
	paginatedRowModel: createPaginatedRowModel(),
	columnMeta: metaHelper<{
		styles?: CSSProperties;
		rowLink?: boolean;
		fitContent?: boolean;
	}>(),
});

type Features = typeof tableFeaturesConfig;

type Props<TData extends RowData> = {
	columns: ColumnDef<Features, TData, any>[];
	// Row type comes from the columns; data may carry extra fields.
	data: NoInfer<TData>[];
	/** Names the table for screen readers; hidden visually unless `noCaption` is false. */
	caption: ReactNode;
	noCaption?: boolean;
	bordered?: boolean;
	fixed?: boolean;
	noScroll?: boolean;
	bottomCaption?: boolean;
	colorVariant?: TableProps["colorVariant"];
	className?: string;
	numberPerPage: number;
	/** Pages served by the caller (one fetch per page); without it the table paginates `data` itself. */
	pagination?: {
		pageCount: number;
		page: number;
		onPageChange: (page: number) => void;
	};
	hideHeaders?: boolean;
	getRowHref?: (row: TData) => string | undefined;
	tableOptions?: Partial<
		Omit<TableOptions<Features, TData>, "features" | "data" | "columns">
	>;
};

export const Table = <TData extends RowData>(props: Props<TData>) => {
	const {
		columns,
		data,
		caption,
		noCaption = true,
		bordered = true,
		fixed,
		noScroll,
		bottomCaption,
		colorVariant,
		className,
		numberPerPage,
		pagination,
		hideHeaders,
		tableOptions,
		getRowHref,
	} = props;

	const { classes, cx } = useStyles();

	const enablePagination = !pagination && data.length > numberPerPage;

	const [pageIndex, setPageIndex] = useState(0);

	const table = useTable({
		features: tableFeaturesConfig,
		data,
		columns,
		...tableOptions,
		manualPagination: !enablePagination,
		state: {
			...tableOptions?.state,
			pagination: { pageIndex, pageSize: numberPerPage },
		},
		onPaginationChange: (updater) => {
			const next =
				typeof updater === "function"
					? updater({ pageIndex, pageSize: numberPerPage })
					: updater;
			setPageIndex(next.pageIndex);
		},
	});

	const pageCount = pagination
		? pagination.pageCount
		: enablePagination
			? table.getPageCount()
			: 0;

	const headers: ReactNode[] | undefined = hideHeaders
		? undefined
		: table.getHeaderGroups().flatMap((group) =>
				group.headers.map((header) => {
					if (header.isPlaceholder) return null;
					return (
						<div
							key={header.id}
							className={classes.headerCell}
							style={{ ...header.column.columnDef.meta?.styles }}
							data-fit-content={
								header.column.columnDef.meta?.fitContent || undefined
							}
						>
							{flexRender(header.column.columnDef.header, header.getContext())}
						</div>
					);
				}),
			);

	const rows: ReactNode[][] = table.getRowModel().rows.map((row) => {
		const href = getRowHref?.(row.original);
		return row.getAllCells().map((cell) => {
			const cellNode = flexRender(
				cell.column.columnDef.cell,
				cell.getContext(),
			);
			const isRowLink = !!href && !!cell.column.columnDef.meta?.rowLink;
			return (
				<div
					key={cell.id}
					className={cx(classes.bodyCell, isRowLink && classes.bodyCellLinked)}
					style={{ ...cell.column.columnDef.meta?.styles }}
					data-fit-content={cell.column.columnDef.meta?.fitContent || undefined}
				>
					{isRowLink ? (
						<Link href={href} className={classes.rowLink} data-row-link>
							{cellNode}
						</Link>
					) : (
						cellNode
					)}
				</div>
			);
		});
	});

	return (
		<>
			<DsfrTable
				headers={headers}
				data={rows}
				caption={caption}
				noCaption={noCaption}
				bordered={bordered}
				fixed={fixed}
				noScroll={noScroll}
				bottomCaption={bottomCaption}
				colorVariant={colorVariant}
				className={cx(
					classes.table,
					!noScroll && classes.scrollable,
					hideHeaders && classes.hiddenHeaders,
					getRowHref && classes.tableWithRowLink,
					className,
				)}
			/>
			{pageCount > 1 && (
				<div className={classes.paginationWrapper}>
					<Pagination
						count={pageCount}
						page={pagination ? pagination.page : pageIndex + 1}
						numberPerPage={numberPerPage}
						onPageChange={(page) =>
							pagination
								? pagination.onPageChange(page)
								: setPageIndex(page - 1)
						}
					/>
				</div>
			)}
		</>
	);
};

// DSFR only hides the caption in its newer markup, which react-dsfr does not render.
export const hiddenCaption = {
	"&.fr-table--no-caption caption": {
		position: "absolute",
		width: 1,
		height: 1,
		padding: 0,
		margin: -1,
		overflow: "hidden",
		clip: "rect(0, 0, 0, 0)",
		whiteSpace: "nowrap",
		border: 0,
	},
} as const;

const useStyles = tss.withName({ Table }).create(() => ({
	table: {
		marginTop: "0!important",
		marginBottom: "0!important",
		...hiddenCaption,
		table: {
			display: "table",
			width: "auto",
			minWidth: "100%",
		},
		"th:has(> [data-fit-content]), td:has(> [data-fit-content])": {
			width: "1%",
			whiteSpace: "nowrap",
		},
		thead: {
			backgroundColor: `${fr.colors.decisions.background.default.grey.default}!important`,
			backgroundImage: `linear-gradient(0deg, ${fr.colors.decisions.border.default.grey.default}, ${fr.colors.decisions.border.default.grey.default})!important`,
		},
		"thead::after, tbody::after": {
			backgroundImage: `linear-gradient(0deg, ${fr.colors.decisions.border.default.grey.default}, ${fr.colors.decisions.border.default.grey.default}), linear-gradient(0deg, ${fr.colors.decisions.border.default.grey.default}, ${fr.colors.decisions.border.default.grey.default}), linear-gradient(0deg, ${fr.colors.decisions.border.default.grey.default}, ${fr.colors.decisions.border.default.grey.default})!important`,
		},
	},
	// The legacy react-dsfr markup has no scroll container, so the `.fr-table` wrapper carries it.
	scrollable: {
		overflowX: "auto",
		overflowY: "hidden",
	},
	headerCell: {
		minWidth: "max-content",
	},
	bodyCell: {
		display: "flex",
		alignItems: "center",
	},
	bodyCellLinked: {
		padding: "0 !important",
		"& > a, & > div": {
			width: "100%",
		},
	},
	tableWithRowLink: {
		"tbody tr": {
			position: "relative",
			cursor: "pointer",
		},
		"tbody tr:hover > td": {
			backgroundColor: `${fr.colors.decisions.background.default.grey.hover} !important`,
			boxShadow: `inset 0 -1px 0 ${fr.colors.decisions.border.default.grey.default}`,
		},
		"tbody td:has(> div > a[data-row-link])": {
			padding: "0 !important",
		},
		"tbody td a[data-row-link], tbody td a[data-row-link]:hover, tbody td a[data-row-link]:focus, tbody td a[data-row-link]:active":
			{
				backgroundColor: "transparent !important",
			},
		// Other controls in the row must stay reachable above the row link's overlay.
		"tbody td :is(button, a:not([data-row-link]), [aria-describedby])": {
			position: "relative",
			zIndex: 1,
		},
	},
	rowLink: {
		display: "flex",
		alignItems: "center",
		width: "100%",
		padding: `${fr.spacing("3v")} ${fr.spacing("4v")}`,
		color: "inherit",
		textDecoration: "none",
		backgroundImage: "none",
		backgroundColor: "transparent",
		fontWeight: "inherit",
		"&:hover, &:focus, &:active, &:focus-visible, &:focus-within": {
			backgroundColor: "transparent",
			backgroundImage: "none",
		},
		// Single link per row: its click area is stretched over the whole row.
		"&::after": {
			content: '""',
			position: "absolute",
			inset: 0,
		},
	},
	hiddenHeaders: {
		"tbody tr:first-of-type td": {
			borderTop: `1px solid ${fr.colors.decisions.border.default.grey.default}`,
		},
		"tbody tr:last-of-type td": {
			borderBottom: `1px solid ${fr.colors.decisions.border.default.grey.default}`,
		},
	},
	paginationWrapper: {
		display: "flex",
		justifyContent: "center",
		marginTop: fr.spacing("4v"),
	},
}));

export default Table;
