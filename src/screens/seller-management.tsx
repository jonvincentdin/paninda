import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { AppText, styles } from '@/components/ui';
import {
  Button,
  ChoiceGroup,
  Field,
} from '@/components/design-system/controls';
import { ConfirmationDialog } from '@/components/design-system/confirmation-dialog';
import { Paging, Problem } from '@/components/discovery';
import { ShopQR } from '@/components/shop-qr';
import type { Client } from '@/lib/discovery/data';
import { validId } from '@/lib/discovery/codes';
import { useResource } from '@/lib/discovery/resource';
import { audit, team, type SellerShop } from '@/lib/seller/data';
import { useSellerCommands } from '@/lib/seller/commands';

export function SellerDetails({
  shop,
  role,
}: {
  shop: SellerShop;
  role: string;
}) {
  const command = useSellerCommands();
  const [name, setName] = useState(shop.name),
    [description, setDescription] = useState(shop.description),
    [area, setArea] = useState(shop.area),
    [hours, setHours] = useState(shop.business_hours),
    [published, setPublished] = useState(String(shop.is_published)),
    [confirm, setConfirm] = useState(false),
    [error, setError] = useState('');
  async function save() {
    if (!name.trim()) {
      setError('Enter a shop name.');
      return;
    }
    setError('');
    await command.run(shop.id, 'update_shop', {
      name: name.trim(),
      description,
      area,
      business_hours: hours,
      is_published: published === 'true',
      revision: shop.revision,
    });
  }
  return (
    <View style={styles.section}>
      <AppText variant="heading" accessibilityRole="header" aria-level={3}>
        Shop details
      </AppText>
      {role === 'staff' ? (
        <>
          <AppText>{shop.description || 'No description provided.'}</AppText>
          <AppText>{shop.area || 'Area not provided'}</AppText>
          <AppText>{shop.business_hours || 'Hours not provided'}</AppText>
        </>
      ) : (
        <>
          <Field
            label="Shop name"
            value={name}
            onChangeText={setName}
            maxLength={120}
            disabled={command.blocked}
          />
          <Field
            label="Description"
            value={description}
            onChangeText={setDescription}
            maxLength={1000}
            multiline
            disabled={command.blocked}
          />
          <Field
            label="Area"
            value={area}
            onChangeText={setArea}
            maxLength={120}
            disabled={command.blocked}
          />
          <Field
            label="Business hours"
            value={hours}
            onChangeText={setHours}
            maxLength={500}
            disabled={command.blocked}
          />
          <ChoiceGroup
            label="Shop visibility"
            value={published}
            options={[
              { value: 'false', label: 'Draft' },
              { value: 'true', label: 'Published' },
            ]}
            onChange={setPublished}
            disabled={command.blocked}
          />
          {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
          <Button disabled={command.blocked} onPress={() => void save()}>
            Save shop details
          </Button>
        </>
      )}
      <ShopQR id={shop.id} />
      {role === 'owner' && (
        <View style={styles.section}>
          <AppText variant="heading">Archive shop</AppText>
          <AppText>
            Hide this shop and stop edits. Its stock and history are retained,
            and an owner can restore it as a draft.
          </AppText>
          <Button
            variant="danger"
            disabled={command.blocked}
            onPress={() => setConfirm(true)}
          >
            Archive shop
          </Button>
          <ConfirmationDialog
            visible={confirm}
            title={`Archive ${shop.name}?`}
            description="Customers will no longer see this shop. Its records will be retained."
            confirmLabel="Archive shop"
            destructive
            onCancel={() => setConfirm(false)}
            onConfirm={() => {
              setConfirm(false);
              void command.run(shop.id, 'archive_shop', {});
            }}
          />
        </View>
      )}
    </View>
  );
}
export function SellerTeam({
  client,
  shop,
  role,
  userId,
}: {
  client: Client;
  shop: SellerShop;
  role: string;
  userId: string;
}) {
  const command = useSellerCommands();
  const [page, setPage] = useState(0),
    [target, setTarget] = useState(''),
    [memberRole, setMemberRole] = useState('staff'),
    [error, setError] = useState(''),
    [confirmation, setConfirmation] = useState<{
      id: string;
      action: 'remove_member' | 'transfer_owner';
    } | null>(null);
  const load = useCallback(
    (signal: AbortSignal) => team(client, shop.id, page, signal),
    [client, shop.id, page],
  );
  const resource = useResource(`${shop.id}:${page}:${command.version}`, load);
  async function save() {
    if (!validId(target.trim())) {
      setError('Enter the account ID shared by this team member.');
      return;
    }
    setError('');
    await command.run(shop.id, 'set_member', {
      user_id: target.trim(),
      role: memberRole,
    });
  }
  return (
    <View style={styles.section}>
      <AppText variant="heading" accessibilityRole="header" aria-level={3}>
        Team
      </AppText>
      <AppText>
        Owners manage membership. Managers edit products and shop details. Staff
        adjust stock and availability.
      </AppText>
      {resource.loading ? (
        <AppText>Loading team…</AppText>
      ) : resource.error ? (
        <Problem retry={resource.retry} />
      ) : (
        resource.data && (
          <>
            {resource.data.rows.map((member) => (
              <View key={member.user_id} style={styles.section}>
                <AppText selectable>{member.user_id}</AppText>
                <AppText>
                  {member.role}
                  {member.user_id === userId ? ' · You' : ''}
                </AppText>
                {role === 'owner' && (
                  <View style={styles.row}>
                    <Button
                      variant="secondary"
                      disabled={command.blocked}
                      onPress={() => {
                        setTarget(member.user_id);
                        setMemberRole(
                          member.role === 'manager' ? 'manager' : 'staff',
                        );
                      }}
                    >
                      Edit role
                    </Button>
                    {member.user_id !== userId && (
                      <Button
                        variant="secondary"
                        disabled={command.blocked}
                        onPress={() =>
                          setConfirmation({
                            id: member.user_id,
                            action: 'transfer_owner',
                          })
                        }
                      >
                        Transfer ownership
                      </Button>
                    )}
                    <Button
                      variant="danger"
                      disabled={command.blocked}
                      onPress={() =>
                        setConfirmation({
                          id: member.user_id,
                          action: 'remove_member',
                        })
                      }
                    >
                      Remove member
                    </Button>
                  </View>
                )}
              </View>
            ))}
            <Paging page={page} more={resource.data.more} onPage={setPage} />
          </>
        )
      )}
      {role === 'owner' && (
        <View style={styles.section}>
          <AppText variant="heading">Add or update a member</AppText>
          <AppText>
            Ask the person for the account ID shown on their signed-in account
            page. No email invitation is sent.
          </AppText>
          <Field
            label="Member account ID"
            value={target}
            onChangeText={setTarget}
            maxLength={36}
            autoCapitalize="none"
            disabled={command.blocked}
          />
          <ChoiceGroup
            label="Member role"
            value={memberRole}
            options={[
              { value: 'staff', label: 'Staff' },
              { value: 'manager', label: 'Manager' },
            ]}
            onChange={setMemberRole}
            disabled={command.blocked}
          />
          {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
          <Button disabled={command.blocked} onPress={() => void save()}>
            Save member
          </Button>
        </View>
      )}
      <ConfirmationDialog
        visible={!!confirmation}
        title={
          confirmation?.action === 'transfer_owner'
            ? 'Transfer shop ownership?'
            : 'Remove this member?'
        }
        description={
          confirmation?.action === 'transfer_owner'
            ? `Account ${confirmation.id} will become an owner of ${shop.name}. You will become a manager.`
            : `Account ${confirmation?.id ?? ''} will lose access to ${shop.name}.`
        }
        confirmLabel={
          confirmation?.action === 'transfer_owner'
            ? 'Transfer ownership'
            : 'Remove member'
        }
        destructive
        onCancel={() => setConfirmation(null)}
        onConfirm={() => {
          if (!confirmation) return;
          const value = confirmation;
          setConfirmation(null);
          void command.run(shop.id, value.action, { user_id: value.id });
        }}
      />
    </View>
  );
}
export function SellerHistory({
  client,
  shopId,
}: {
  client: Client;
  shopId: string;
}) {
  const [page, setPage] = useState(0);
  const load = useCallback(
    (signal: AbortSignal) => audit(client, shopId, page, signal),
    [client, shopId, page],
  );
  const resource = useResource(`${shopId}:${page}`, load);
  if (resource.loading) return <AppText>Loading shop history…</AppText>;
  if (resource.error) return <Problem retry={resource.retry} />;
  return (
    <View style={styles.section}>
      <AppText variant="heading" accessibilityRole="header" aria-level={3}>
        Shop history
      </AppText>
      <AppText>
        Server-recorded changes, newest first. Stock history on each product
        includes the resulting balance.
      </AppText>
      {resource.data?.rows.length === 0 && (
        <AppText>No changes recorded yet.</AppText>
      )}
      {resource.data?.rows.map((row) => {
        const detail =
          row.details &&
          typeof row.details === 'object' &&
          !Array.isArray(row.details)
            ? row.details
            : {};
        return (
          <View key={row.id} style={styles.destinationCopy}>
            <AppText variant="label">{row.action.replaceAll('_', ' ')}</AppText>
            {typeof detail.name === 'string' && (
              <AppText>{detail.name}</AppText>
            )}
            {typeof detail.reason === 'string' && (
              <AppText>{detail.reason}</AppText>
            )}
            {typeof detail.delta === 'number' && (
              <AppText>
                {detail.delta > 0 ? '+' : ''}
                {detail.delta} units
              </AppText>
            )}
            <AppText variant="caption">
              {new Date(row.created_at).toLocaleString()} · Account{' '}
              {row.actor_id.slice(0, 8)}
            </AppText>
          </View>
        );
      })}
      <Paging
        page={page}
        more={resource.data?.more ?? false}
        onPage={setPage}
      />
    </View>
  );
}
