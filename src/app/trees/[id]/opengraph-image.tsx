import { notFound } from 'next/navigation';

import { env } from '#env.js';
import { type getOgInfo } from '#server/api/openGraph.ts';
import { type ServerFunctionReturn } from '#server/helpers.ts';
import {
	imageResponse,
	imageSize,
	randomBackground
} from '#utils/imageResponse.ts';
import { getIconPath } from '#utils/index.ts';

export const size = imageSize;
export const contentType = 'image/webp';

const Image = async ({ params }: PageProps<'/trees/[id]'>) => {
	const { id } = await params;
	const res = await fetch(`${env.DEPLOY_URL}/api/og/${id}`);
	if (!res.ok) notFound();
	const r = (await res.json()) as ServerFunctionReturn<typeof getOgInfo>;
	if (!r) notFound();
	return await imageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				gap: 32,
				color: 'white',
				background: '#0f0d0c',
				backgroundImage: await randomBackground()
			}}
		>
			<div style={{ fontSize: 64, color: '#f9a146' }}>Talent Builder</div>

			<div
				style={{
					display: 'flex',
					flexWrap: 'wrap',
					justifyContent: 'center',
					gap: 16,
					alignItems: 'center',
					textAlign: 'center'
				}}
			>
				<div
					style={{
						position: 'relative',
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'center'
					}}
				>
					<img
						src={getIconPath(r.icon, env.DEPLOY_URL)}
						alt={`${r.name} Icon`}
						width={112}
						height={112}
					/>
					<img
						src={`${env.DEPLOY_URL}/icon_frame.png`}
						alt="Frame"
						width={128}
						height={128}
						style={{ position: 'absolute' }}
					/>
				</div>
				<span style={{ fontSize: 118, maxHeight: 235, overflow: 'hidden' }}>
					{r.name}
				</span>
			</div>

			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 16,
					fontSize: 48
				}}
			>
				<span style={{ color: '#929391' }}>Created by</span>
				{r.createdBy.image && (
					<img
						src={`${r.createdBy.image}?size=64`}
						alt={`${r.createdBy.name}'s avatar`}
						width={64}
						height={64}
						style={{ borderRadius: '100%' }}
					/>
				)}
				<span
					style={{
						color:
							r.createdBy.role === 'admin'
								? '#8dd958'
								: r.createdBy.role === 'supporter'
									? '#41c8d4'
									: 'white'
					}}
				>
					{r.createdBy.name}
				</span>
			</div>
		</div>
	);
};

export default Image;
