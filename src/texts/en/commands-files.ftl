### File commands (src/engine/commands/files.ts): error messages
### taken from coreutils (LANG=C). { $target }: path typed.
### Shared errors (no such file, Permission denied…) are
### in shell.ftl.

## ls

ls-access-missing = ls: cannot access '{ $target }': No such file or directory
ls-access-permission = ls: cannot access '{ $target }': Permission denied
ls-open-permission = ls: cannot open directory '{ $target }': Permission denied

## cd

cd-not-one-directory = cd: { $target }: Not a directory (it's an object: try cat)
# cd - with no previous directory (bash: "OLDPWD not set").
cd-old-missing = cd: OLDPWD not set

## cat, mv, cp, rm, touch, mkdir

cat-usage = Usage: cat file
mv-usage = Usage: mv source destination
mv-missing = mv: cannot stat '{ $target }': No such file or directory
# Game simplification: places are not moved.
mv-place = mv: cannot move '{ $target }': a place of the story is inside, and the game keeps the story's places where they are
mv-permission = mv: cannot move '{ $target }': Permission denied
cp-usage =
    cp: missing file operand
    Try 'cp --help' for more information.
cp-destination-missing =
    cp: missing destination file operand after '{ $target }'
    Try 'cp --help' for more information.
cp-missing = cp: cannot stat '{ $target }': No such file or directory
cp-directory = cp: -r not specified; omitting directory '{ $target }'
cp-same-file = cp: '{ $source }' and '{ $destination }' are the same file
mv-same-file = mv: '{ $source }' and '{ $destination }' are the same file
cp-read-permission = cp: cannot open '{ $target }' for reading: Permission denied
rm-usage = Usage: rm file
# ln (coreutils messages)
ln-operand-missing =
    ln: missing file operand
    Try 'ln --help' for more information.
ln-impossible-symbolic = ln: failed to create symbolic link '{ $target }': { $reason }
ln-impossible-physical = ln: failed to create hard link '{ $target }': { $reason }
ln-exists = File exists
ln-permission = Permission denied
ln-missing = No such file or directory
ln-access-impossible = ln: failed to access '{ $target }': No such file or directory
ln-physical-directory = ln: { $target }: hard link not allowed for directory
rm-missing = rm: cannot remove '{ $target }': No such file or directory
rm-directory = rm: cannot remove '{ $target }': Is a directory
rm-permission = rm: cannot remove '{ $target }': Permission denied
touch-usage =
    touch: missing file operand
    Try 'touch --help' for more information.
touch-date-invalid = touch: invalid date format '{ $date }'
mkdir-usage =
    mkdir: missing operand
    Try 'mkdir --help' for more information.
mkdir-exists = mkdir: cannot create directory '{ $target }': File exists

## chmod

chmod-usage =
    chmod: missing operand
    Try 'chmod --help' for more information.
chmod-operand-missing =
    chmod: missing operand after '{ $mode }'
    Try 'chmod --help' for more information.
chmod-access-missing = chmod: cannot access '{ $target }': No such file or directory
chmod-access-permission = chmod: cannot access '{ $target }': Permission denied
chmod-not-allowed = chmod: changing permissions of '{ $target }': Operation not permitted
# { $permissions }: what was typed (e.g. o-w)
chmod-mode-incorrect =
    chmod: invalid mode: '{ $permissions }'
    Try 'chmod --help' for more information.

## find

# { $predicate }: the unknown option typed
find-predicate-unknown = find: unknown predicate `{ $predicate }'
find-argument-missing = find: missing argument to `{ $predicate }'
# { $predicate }: -mtime, -maxdepth; { $value }: what was typed
find-argument-numeric = find: invalid argument `{ $value }' to `{ $predicate }'
find-missing = find: '{ $target }': No such file or directory
find-permission = find: '{ $target }': Permission denied
find-remove-not-empty = find: cannot delete '{ $target }': Directory not empty
find-remove-permission = find: cannot delete '{ $target }': Permission denied

## du, df

missing = du: cannot access '{ $target }': No such file or directory
# The column headers of df (coreutils), one per column: the table widens
# each column to its widest cell.
df-filesystem = Filesystem
df-blocks = 1K-blocks
df-size = Size
df-used = Used
df-available = Available
df-avail = Avail
df-use = Use%
df-mounted = Mounted on
df-inodes = Inodes
df-iused = IUsed
df-ifree = IFree
df-iuse = IUse%
# df -T: the title of the type column.
df-type = Type
depth = du: invalid maximum depth

## tar

tar-usage = Usage: tar -czf archive.tar.gz place  |  tar -tzf archive.tar.gz  |  tar -xzf archive.tar.gz [-C place]
tar-archive-empty =
    tar: Cowardly refusing to create an empty archive
    Try 'tar --help' or 'tar --usage' for more information.
tar-open-impossible = tar: { $target }: Cannot open: No such file or directory
tar-fatal = tar: Error is not recoverable: exiting now
tar-child-status = tar: Child returned status { $status }
tar-not-one-archive =
    tar: This does not look like a tar archive
    tar: Exiting with failure status due to previous errors
# An archive cut off while being written (gzip, then tar, like GNU tar).
tar-truncated =
    gzip: stdin: unexpected end of file
    tar: Unexpected EOF in archive
    tar: Error is not recoverable: exiting now
tar-option-missing = tar: You must specify one of the '-Acdtrux', '--delete' or '--test-label' options

## cp, mv, rm and rmdir: options (coreutils 9.4's messages)

target-not-directory = { $command }: target '{ $target }': Not a directory
target-missing = { $command }: target '{ $target }': No such file or directory
# -i: the question (the code adds the space after it); y (or yes) replaces the file.
cp-overwrite = cp: overwrite '{ $target }'? 
mv-overwrite = mv: overwrite '{ $target }'? 
# mv -v
mv-renamed = renamed '{ $source }' -> '{ $destination }'
rm-ask = rm: remove regular file '{ $target }'? 
rm-ask-empty = rm: remove regular empty file '{ $target }'? 
rm-ask-link = rm: remove symbolic link '{ $target }'? 
rm-removed = removed '{ $target }'
rm-removed-directory = removed directory '{ $target }'
rm-ask-descend = rm: descend into directory '{ $target }'?
rm-ask-directory = rm: remove directory '{ $target }'?
rm-dot = rm: refusing to remove '.' or '..' directory: skipping '{ $target }'
rm-preserve-root =
    rm: it is dangerous to operate recursively on '{ $target }'
    rm: use --no-preserve-root to override this failsafe
rm-busy = rm: cannot remove '{ $target }': Device or resource busy
rm-not-permitted = rm: cannot remove '{ $target }': Operation not permitted
rm-other-device = rm: skipping '{ $target }', since it's on a different device
# Deliberate differences from GNU rm and mv: the game keeps the system's places and the story's.
rm-system = rm: cannot remove '{ $target }': the game keeps the system's own places (/, /etc, /usr/lib, /var/log…), which root could destroy on a real server
rm-story-place = rm: cannot remove '{ $target }': a place of the story is inside, and the game keeps the story's places
mv-system = mv: cannot move '{ $target }': the game keeps the system's own places (/, /etc, /usr/lib, /var/log…) where they are
mv-into-itself = mv: cannot move '{ $source }' to a subdirectory of itself, '{ $target }'
mv-busy = mv: cannot move '{ $source }' to '{ $target }': Device or resource busy
mv-over-file = mv: cannot overwrite non-directory '{ $target }' with directory '{ $source }'
mv-not-empty = mv: cannot move '{ $source }' to '{ $target }': Directory not empty
mv-over-directory = mv: cannot overwrite directory '{ $target }' with non-directory
mv-denied = mv: cannot move '{ $source }' to '{ $target }': Permission denied
rmdir-usage =
    rmdir: missing operand
    Try 'rmdir --help' for more information.
rmdir-failed = rmdir: failed to remove '{ $target }': { $reason }
rmdir-missing = No such file or directory
rmdir-not-directory = Not a directory
rmdir-not-empty = Directory not empty
rmdir-permission = Permission denied
rmdir-removing = rmdir: removing directory, '{ $target }'
