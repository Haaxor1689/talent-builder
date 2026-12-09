'use client';

import { useQueryClient } from '@tanstack/react-query';
import { LockKeyhole, Pencil, PlusCircle, Save, Trash2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
	Controller,
	FormProvider,
	useController,
	useForm
} from 'react-hook-form';

import ColorPicker from '#components/form/ColorPicker.tsx';
import IconPicker from '#components/form/IconPicker.tsx';
import Input from '#components/form/Input.tsx';
import SlugInput from '#components/form/SlugInput.tsx';
import VisibilityInput from '#components/form/VisibilityInput.tsx';
import Dialog, { closeDialog } from '#components/styled/Dialog.tsx';
import TextButton from '#components/styled/TextButton.tsx';
import { toast } from '#components/ToastProvider.tsx';
import useAsyncAction from '#hooks/useAsyncAction.tsx';
import useIsSupporter from '#hooks/useIsSupporter.tsx';
import {
	deleteTalentGroup,
	upsertTalentGroup
} from '#server/api/talentGroup.actions.ts';
import { TalentGroupForm } from '#server/schemas.ts';
import { invoke, zodResolver } from '#utils/index.ts';

type Props = { group?: TalentGroupForm };

const ClassDialog = ({ group }: Props) => {
	const { isSupporter, supportCta } = useIsSupporter(
		group ? 'Editing classes' : 'Creating classes'
	);
	const router = useRouter();
	const queryClient = useQueryClient();
	const [isPending, startTransition] = useAsyncAction();

	const formProps = useForm({
		defaultValues: group ?? TalentGroupForm.parse({}),
		resolver: zodResolver(TalentGroupForm)
	});
	const slug = useController({ name: 'slug', control: formProps.control });
	const { errors } = formProps.formState;

	return (
		<Dialog
			trigger={open =>
				group ? (
					<TextButton icon={<Pencil />} title="Edit class" onClick={open} />
				) : (
					<TextButton icon={<PlusCircle />} onClick={open}>
						Add new class
					</TextButton>
				)
			}
			className="max-w-[min(calc(100%-1rem),var(--container-xl))]"
		>
			<FormProvider {...formProps}>
				<h3 className="haax-color">{group ? 'Edit class' : 'Add class'}</h3>
				<hr />
				{supportCta}

				<div className="flex items-center gap-2">
					<IconPicker name="icon" disabled={!isSupporter} />
					<Input
						placeholder="Class name"
						{...formProps.register('name')}
						error={errors.name?.message}
						disabled={!isSupporter}
						className="grow"
					/>
				</div>

				<SlugInput
					placeholder={formProps.getValues('id')}
					slug={slug.field.value}
					setSlug={value => slug.field.onChange(value)}
					url="/collections/[collection]/"
				/>

				<Controller<TalentGroupForm, 'color'>
					name="color"
					render={({ field }) => (
						<div className="flex flex-col gap-1">
							<ColorPicker
								value={field.value}
								onChange={field.onChange}
								disabled={!isSupporter}
							/>
							{errors.color?.message && (
								<p className="text-sm text-red">{errors.color.message}</p>
							)}
						</div>
					)}
				/>

				<Controller<TalentGroupForm, 'visibility'>
					name="visibility"
					render={({ field }) => (
						<VisibilityInput
							visibility={field.value}
							setVisibility={value => field.onChange(value)}
							noLocal
							disabled={!isSupporter}
						/>
					)}
				/>

				<hr />
				<div className="-m-2 flex gap-2">
					{group && (
						<Dialog
							trigger={open => (
								<TextButton
									icon={<Trash2 />}
									className="text-red"
									onClick={open}
									disabled={!isSupporter}
								>
									Delete
								</TextButton>
							)}
						>
							<h3 className="haax-color">Delete class?</h3>
							<hr />
							<p className="text-blue-gray">
								Are you sure you want to delete{' '}
								<span>&quot;{group.name}&quot;</span> class?
							</p>
							<p className="text-blue-gray">This action cannot be undone!</p>
							<hr />
							<div className="-m-2 flex justify-end gap-2">
								<TextButton icon={<X />} onClick={closeDialog}>
									Cancel
								</TextButton>
								<TextButton
									icon={<Trash2 />}
									loading={isPending}
									className="text-red"
									onClick={startTransition(async currentTarget => {
										await invoke(deleteTalentGroup({ id: group.id }));
										await Promise.all([
											queryClient.invalidateQueries({
												queryKey: ['talent-groups']
											}),
											queryClient.invalidateQueries({
												queryKey: ['talent-group']
											}),
											queryClient.invalidateQueries({
												queryKey: ['talent-group-items']
											})
										]);
										toast({
											message: 'Class deleted',
											type: 'success'
										});
										closeDialog({ currentTarget: currentTarget as never });
										router.refresh();
									})}
								>
									Delete
								</TextButton>
							</div>
						</Dialog>
					)}
					<div className="grow" />
					<TextButton icon={<X />} onClick={closeDialog}>
						Cancel
					</TextButton>
					<TextButton
						icon={
							!isSupporter ? <LockKeyhole /> : group ? <Save /> : <PlusCircle />
						}
						loading={isPending}
						disabled={!isSupporter}
						onClick={startTransition(async currentTarget => {
							const valid = await formProps.trigger();
							if (!valid) return;
							await invoke(upsertTalentGroup(formProps.getValues()));
							await Promise.all([
								queryClient.invalidateQueries({ queryKey: ['talent-groups'] }),
								queryClient.invalidateQueries({ queryKey: ['talent-group'] }),
								queryClient.invalidateQueries({
									queryKey: ['talent-group-items']
								})
							]);
							toast({
								message: group ? 'Class saved' : 'Class created',
								type: 'success'
							});
							if (!group) formProps.reset(TalentGroupForm.parse({}));
							closeDialog({ currentTarget: currentTarget as never });
							router.refresh();
						})}
					>
						{group ? 'Save' : 'Create'}
					</TextButton>
				</div>
			</FormProvider>
		</Dialog>
	);
};

export default ClassDialog;
